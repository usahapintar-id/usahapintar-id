"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from "firebase/firestore";
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from "@/lib/firebase";
import {
  evaluasiStatusLangganan,
  kunciBulanSekarang,
  sanitasiImageDataUrl,
  type EvaluasiLangganan,
  type PaketTier,
  type StatusLangganan,
} from "@/lib/paket";
import {
  imporProfilUsahaDariAkunLamaFirestore,
  pilihUsahaAktifDariDaftar,
  setUsahaAktifFirestore,
  type BusinessProfileRecord,
} from "@/lib/profilUsaha";

export function sanitasiPhotoUrl(url?: string | null): string {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed.startsWith("https://")) return "";
  return trimmed.slice(0, 500);
}

export type OnboardingStatus =
  | "not_started"
  | "in_progress"
  | "skipped"
  | "completed";

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  businessName: string;
  businessPhone: string;
  businessAddress: string;
  businessLogoData: string;
  activeBusinessId?: string;
  onboardingStatus?: OnboardingStatus;
  plan: PaketTier;
  subscriptionStatus?: StatusLangganan;
  subscriptionStartAt?: Timestamp | null;
  subscriptionEndAt?: Timestamp | null;
  invoiceMonthKey: string;
  invoiceCountThisMonth: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProfilTokoInput {
  displayName?: string;
  businessName: string;
  businessPhone: string;
  businessAddress: string;
  businessLogoData: string;
}

interface FirebaseContextValue {
  user: User | null;
  profile: UserProfileData | null;
  businesses: BusinessProfileRecord[];
  activeBusiness: BusinessProfileRecord | null;
  businessesLoading: boolean;
  effectivePlan: PaketTier;
  subscriptionInfo: EvaluasiLangganan;
  isAdmin: boolean;
  authReady: boolean;
  profileLoading: boolean;
  authBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginDenganGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  simpanProfilToko: (input: ProfilTokoInput) => Promise<void>;
  switchActiveBusiness: (business: BusinessProfileRecord) => Promise<void>;
  imporUsahaDariAkunLama: () => Promise<string | null>;
  simpanStatusOnboarding: (status: OnboardingStatus) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(
  undefined
);

const EMAIL_ADMIN_UTAMA = "cuantrick@gmail.com";

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [businesses, setBusinesses] = useState<BusinessProfileRecord[]>([]);
  const [businessesLoading, setBusinessesLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfile(null);
        setBusinesses([]);
        setBusinessesLoading(false);
        setIsAdmin(false);
        setProfileLoading(false);
      } else if (nextUser.emailVerified) {
        setAuthError(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    if (!user.emailVerified) {
      setAuthError(
        "Email akun Google Anda belum terverifikasi. Gunakan akun Google terverifikasi untuk sinkronisasi data."
      );
      setProfileLoading(false);
      return;
    }

    const userPath = `users/${user.uid}`;
    const userRef = doc(db, "users", user.uid);
    let cancelled = false;
    let unsubProfile: (() => void) | undefined;

    async function initAndSubscribe() {
      if (!user) return;
      setProfileLoading(true);
      try {
        const snap = await getDoc(userRef);
        const safePhotoUrl = sanitasiPhotoUrl(user.photoURL);
        if (!snap.exists() && !cancelled) {
          const fallbackName = (
            user.displayName ||
            user.email?.split("@")[0] ||
            "Pemilik Usaha"
          )
            .trim()
            .slice(0, 100);
          const safeEmail = (user.email || "pengguna@cuankit.id")
            .trim()
            .slice(0, 160);
          await setDoc(userRef, {
            uid: user.uid,
            displayName: fallbackName || "Pemilik Usaha",
            email: safeEmail,
            photoURL: safePhotoUrl,
            businessName: "",
            businessPhone: "",
            businessAddress: "",
            businessLogoData: "",
            onboardingStatus: "not_started",
            plan: "gratis",
            subscriptionStatus: "none",
            subscriptionStartAt: null,
            subscriptionEndAt: null,
            invoiceMonthKey: kunciBulanSekarang(),
            invoiceCountThisMonth: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (snap.exists() && !cancelled) {
          const existingData = snap.data() as Partial<UserProfileData>;
          const needsPhotoBackfill = existingData.photoURL === undefined;
          const hasUpdatedGooglePhoto =
            safePhotoUrl !== "" && existingData.photoURL !== safePhotoUrl;

          if (needsPhotoBackfill || hasUpdatedGooglePhoto) {
            await updateDoc(userRef, {
              photoURL: safePhotoUrl,
              updatedAt: serverTimestamp(),
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          setProfileLoading(false);
          setAuthError(
            "Gagal menyinkronkan profil akun dengan server. Coba muat ulang halaman atau masuk kembali."
          );
        }
        try {
          handleFirestoreError(err, OperationType.WRITE, userPath);
        } catch {
          // Sudah dicatat oleh handleFirestoreError; jangan biarkan unhandled promise rejection
        }
        return;
      }

      if (cancelled) return;

      unsubProfile = onSnapshot(
        userRef,
        (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfileData);
          }
          setProfileLoading(false);
        },
        (err) => {
          setProfileLoading(false);
          setAuthError("Gagal memuat data profil akun dari server.");
          console.error("Firestore profile snapshot error:", err);
        }
      );
    }

    void initAndSubscribe();

    return () => {
      cancelled = true;
      if (unsubProfile) unsubProfile();
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setIsAdmin(false);
      return;
    }

    if (user.email?.toLowerCase() === EMAIL_ADMIN_UTAMA) {
      setIsAdmin(true);
      return;
    }

    let cancelled = false;
    void getDoc(doc(db, "admins", user.uid))
      .then((snap) => {
        if (!cancelled) {
          setIsAdmin(snap.exists() && snap.data()?.role === "admin");
        }
      })
      .catch(() => {
        if (!cancelled) setIsAdmin(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Langganan daftar profil usaha pengguna yang terverifikasi
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setBusinesses([]);
      setBusinessesLoading(false);
      return;
    }

    setBusinessesLoading(true);
    const qBiz = query(
      collection(db, "businesses"),
      where("ownerId", "==", user.uid),
      limit(50)
    );

    const unsubBiz = onSnapshot(
      qBiz,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<BusinessProfileRecord, "id">),
        }));
        list.sort((a, b) => {
          if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
          const tA = a.createdAt?.toMillis?.() ?? 0;
          const tB = b.createdAt?.toMillis?.() ?? 0;
          if (tA !== tB) return tA - tB;
          return a.name.localeCompare(b.name, "id");
        });
        setBusinesses(list);
        setBusinessesLoading(false);
      },
      (err) => {
        setBusinessesLoading(false);
        console.error("Firestore businesses snapshot error:", err);
      }
    );

    return () => unsubBiz();
  }, [authReady, user]);

  const activeBusiness = pilihUsahaAktifDariDaftar(
    businesses,
    profile?.activeBusinessId
  );

  const subscriptionInfo = evaluasiStatusLangganan(profile, nowTick);
  const effectivePlan = subscriptionInfo.effectivePlan;

  useEffect(() => {
    if (!subscriptionInfo.isProActive || subscriptionInfo.endAtMs === null) {
      return;
    }
    const sisaMs = subscriptionInfo.endAtMs - Date.now();
    if (sisaMs <= 0) {
      setNowTick(Date.now());
      return;
    }
    if (sisaMs > 2_147_483_647) return;
    const timer = window.setTimeout(() => {
      setNowTick(Date.now());
    }, sisaMs + 500);
    return () => window.clearTimeout(timer);
  }, [subscriptionInfo.isProActive, subscriptionInfo.endAtMs]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const loginDenganGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code: unknown }).code)
          : "";
      const host =
        typeof window !== "undefined" ? window.location.hostname : "situs ini";
      console.error("Google Sign-In error:", code || "unknown", err);

      if (code === "auth/popup-closed-by-user") {
        setAuthError("Jendela masuk Google ditutup sebelum selesai.");
      } else if (code === "auth/cancelled-popup-request") {
        setAuthError(
          "Permintaan login sebelumnya dibatalkan. Silakan klik Masuk Google sekali lagi."
        );
      } else if (code === "auth/popup-blocked") {
        setAuthError(
          "Popup login diblokir browser. Izinkan popup untuk situs ini lalu coba lagi."
        );
      } else if (code === "auth/unauthorized-domain") {
        setAuthError(
          `Domain "${host}" belum terdaftar di Authorized Domains Firebase Authentication (${code}).`
        );
      } else if (code === "auth/operation-not-allowed") {
        setAuthError(
          `Login Google belum diaktifkan pada Firebase Authentication (${code}).`
        );
      } else if (code === "auth/web-storage-unsupported") {
        setAuthError(
          `Browser memblokir cookie atau penyimpanan pihak ketiga yang dibutuhkan login Google (${code}).`
        );
      } else if (code === "auth/network-request-failed") {
        setAuthError(
          `Koneksi ke layanan login Google gagal atau terhambat jaringan/iframe (${code}).`
        );
      } else if (
        code === "auth/missing-iframe-start" ||
        code === "auth/internal-error"
      ) {
        setAuthError(
          `Proses login Google terganggu oleh pembatasan browser atau iframe (${code}).`
        );
      } else {
        setAuthError(
          `Gagal masuk dengan Google${code ? ` (${code})` : ""}. Silakan coba lagi.`
        );
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signOut(auth);
      setProfile(null);
      setBusinesses([]);
    } catch (err) {
      console.error("Google Sign-Out error:", err);
      setAuthError("Gagal keluar dari akun. Coba muat ulang halaman.");
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const simpanProfilToko = useCallback(
    async (input: ProfilTokoInput) => {
      if (!user) throw new Error("Silakan masuk akun terlebih dahulu.");
      const userPath = `users/${user.uid}`;
      const userRef = doc(db, "users", user.uid);
      const nextDisplayName = (
        input.displayName ??
        profile?.displayName ??
        user.displayName ??
        "Pemilik Usaha"
      )
        .trim()
        .slice(0, 100);

      try {
        await updateDoc(userRef, {
          displayName: nextDisplayName || "Pemilik Usaha",
          businessName: input.businessName.trim().slice(0, 120),
          businessPhone: input.businessPhone.trim().slice(0, 32),
          businessAddress: input.businessAddress.trim().slice(0, 240),
          businessLogoData: sanitasiImageDataUrl(input.businessLogoData, 120000),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    },
    [user, profile?.displayName]
  );

  const switchActiveBusiness = useCallback(
    async (business: BusinessProfileRecord) => {
      if (!user) throw new Error("Silakan masuk akun terlebih dahulu.");
      await setUsahaAktifFirestore(user.uid, business);
    },
    [user]
  );

  const imporUsahaDariAkunLama = useCallback(async () => {
    if (!user || !profile) return null;
    return imporProfilUsahaDariAkunLamaFirestore({
      uid: user.uid,
      legacy: {
        businessName: profile.businessName,
        businessPhone: profile.businessPhone,
        businessAddress: profile.businessAddress,
        businessLogoData: profile.businessLogoData,
        displayName: profile.displayName,
      },
      existingBusinesses: businesses,
    });
  }, [user, profile, businesses]);

  const simpanStatusOnboarding = useCallback(
    async (status: OnboardingStatus) => {
      if (!user) return;
      const userPath = `users/${user.uid}`;
      const userRef = doc(db, "users", user.uid);
      try {
        await updateDoc(userRef, {
          onboardingStatus: status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    },
    [user]
  );

  return (
    <FirebaseContext.Provider
      value={{
        user,
        profile,
        businesses,
        activeBusiness,
        businessesLoading,
        effectivePlan,
        subscriptionInfo,
        isAdmin,
        authReady,
        profileLoading,
        authBusy,
        authError,
        clearAuthError,
        loginDenganGoogle,
        logout,
        simpanProfilToko,
        switchActiveBusiness,
        imporUsahaDariAkunLama,
        simpanStatusOnboarding,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebaseAuth() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error("useFirebaseAuth harus dipakai di dalam FirebaseProvider");
  }
  return ctx;
}
