import React, { useState, useEffect } from 'react';
import { 
  X, 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  Settings, 
  Truck, 
  AlertTriangle, 
  Search, 
  CheckCircle2, 
  Check, 
  RefreshCw, 
  Eye, 
  Building, 
  Sliders, 
  Image as ImageIcon, 
  Tag, 
  Star, 
  ListPlus, 
  ArrowUp, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  MapPin, 
  ShieldCheck, 
  UserCheck, 
  UserPlus, 
  EyeOff, 
  Award, 
  Layers,
  Users,
  Upload,
  Mail,
  Phone,
  ExternalLink,
  Film,
  CreditCard,
  Lock,
  Building2,
  Bot,
  Wrench
} from 'lucide-react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import { Product, Order, GatewaySettings, BrandSettings, OrderStatus, AdminUser, UserProfile, ServiceBooking, ServiceBookingStatus } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { CATEGORIES } from '../../data/initialProducts';
import { UnitworldLogo } from '../common/UnitworldLogo';
import {
  auth,
  googleProvider,
  DEFAULT_BRAND_LOGO,
  findUserByEmail,
  saveUserProfile,
  getUserProfile,
  isAuthorizedAdminEmail,
  verifyAdminCredentials,
  registerUserCredential,
  verifyUserCredential
} from '../../firebase';
import {
  processMediaFile,
  recompressDataUrl,
  STORE_VIDEO_SECTIONS,
  MAX_VIDEO_SIZE_BYTES,
  checkCloudinaryStatus,
  isInlineDatabaseMedia,
  migrateStoredMediaUrlToCloudinary,
  CloudinaryStatus,
} from '../../utils/mediaStorage';
import { MediaViewer } from '../common/MediaViewer';
import { MediaUploaderModal } from './MediaUploaderModal';
import { ProductBotPanel } from './ProductBotPanel';

const PRESET_IMAGE_ASSETS = [
  { label: '2025 Land Cruiser VXR Front', url: '/assets/images/car_landcruiser_vxr_1790462842346.jpg' },
  { label: '2021 Highlander XSE Exterior', url: '/assets/images/car_highlander_xse_1790462851011.jpg' },
  { label: '2017 Highlander Limited Luxury', url: '/assets/images/car_highlander_limited_1790462852222.jpg' },
  { label: '2017 Lexus RX350 Luxury', url: '/assets/images/car_lexus_rx350_1790462861358.jpg' },
  { label: '2010 Toyota Camry Toks', url: '/assets/images/car_camry_2010_1790462872857.jpg' },
  { label: 'Indomie Chicken Flavor Carton', url: '/assets/images/indomie_chicken_carton.jpg' },
  { label: 'Oraimo 30000mAh Power Bank', url: '/assets/images/oraimo_powerbank_30000mah.jpg' },
  { label: 'Oraimo Watch 5 Lite Smartwatch', url: '/assets/images/oraimo_smartwatch.jpg' },
  { label: 'Binatone 18" Standing Fan', url: '/assets/images/electric_standing_fan.jpg' },
  { label: 'Silver Crest 4500W Blender', url: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=800&q=80' },
  { label: 'Itel A70 128GB Smartphone', url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80' },
  { label: 'Nivea Men 72H Roll-On 3-Pack', url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80' },
  { label: 'Golden Penny Soya Oil 5L', url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80' },
  { label: 'Nestle Milo Refill Pack 800g', url: 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=800&q=80' },
  { label: 'Morning Fresh Dishwashing Liquid 1L', url: 'https://images.unsplash.com/photo-1585832770485-e68a5dbfad52?auto=format&fit=crop&w=800&q=80' },
  { label: 'Benue Farm Fresh Yam Tubers', url: '/assets/images/real_benue_yam_tubers_1790463596532.jpg' },
  { label: 'Pure Delta Palm Oil 25L Keg', url: '/assets/images/delta_palm_oil_keg_1790463610040.jpg' },
  { label: '50kg Royal Stallion Rice Bag', url: '/assets/images/royal_stallion_rice_1790463620369.jpg' },
  { label: 'Olive Ribbed 2-Piece Set', url: '/assets/images/olive_twopiece_set_1790463639851.jpg' },
  { label: 'Patchwork Resort Set', url: '/assets/images/patchwork_resort_set_1790463649928.jpg' },
  { label: 'Monochrome Split Set', url: '/assets/images/monochrome_split_set_1790463659716.jpg' },
  { label: 'Khaki Fleece Shorts', url: '/assets/images/fleece_shorts_khaki_1790463670407.jpg' },
  { label: 'Striped Knit Polo & Shorts', url: '/assets/images/striped_knit_set_1790463679741.jpg' },
  { label: 'iPhone 16 Pro Max Desert', url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80' },
  { label: 'Sony Bravia 4K 65-Inch TV', url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80' },
  { label: 'Luxury 5x5 Bounce Human Hair', url: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1000&q=80' },
  { label: 'SDD Celebrity Fringe Human Hair', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Jerry Curl 4x4 Natural Color', url: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Pixie Curl Water Friendly', url: 'https://images.unsplash.com/photo-1584297091622-af8e5bd80b13?auto=format&fit=crop&w=1000&q=80' },
];

interface AdminPortalProps {
  isOpen?: boolean;
  onClose: () => void;
  currentUser?: UserProfile | null;
  onAdminLoginSuccess?: (admin: UserProfile) => void;
  onAdminSignOut?: () => void;
  products: Product[];
  orders: Order[];
  users: UserProfile[];
  gatewaySettings: GatewaySettings;
  brandSettings: BrandSettings;
  admins: AdminUser[];
  onCreateProduct: (product: Product) => Promise<void>;
  onUpdateProduct: (productId: string, updates: Partial<Product>) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<void>;
  onSaveGatewaySettings: (settings: GatewaySettings) => Promise<void>;
  onSaveBrandSettings: (settings: BrandSettings) => Promise<void>;
  onSyncCatalogToDb: () => Promise<void>;
  onAddAdmin: (admin: AdminUser) => Promise<void>;
  onRemoveAdmin: (adminId: string) => Promise<void>;
  onToggleAdminStatus: (adminId: string, isActive: boolean) => Promise<void>;
  onMakeCurrentUserAdmin?: () => void;
  onUpdateUser?: (updated: UserProfile) => Promise<void>;
  serviceBookings?: ServiceBooking[];
  onUpdateServiceBookingStatus?: (bookingId: string, status: ServiceBookingStatus) => Promise<void>;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  isOpen = true,
  onClose,
  currentUser,
  onAdminLoginSuccess,
  onAdminSignOut,
  products,
  orders,
  users,
  gatewaySettings,
  brandSettings,
  admins,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onSaveGatewaySettings,
  onSaveBrandSettings,
  onSyncCatalogToDb,
  onAddAdmin,
  onRemoveAdmin,
  onToggleAdminStatus,
  onMakeCurrentUserAdmin,
  onUpdateUser,
  serviceBookings = [],
  onUpdateServiceBookingStatus,
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'bot' | 'media' | 'orders' | 'bookings' | 'users' | 'admins' | 'settings'>('products');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState('');
  const [isBatchMediaOpen, setIsBatchMediaOpen] = useState(false);
  const [batchMediaInitialProduct, setBatchMediaInitialProduct] = useState<string | undefined>(undefined);
  const [selectedMediaProductId, setSelectedMediaProductId] = useState<string>('');
  const [mediaTabStatus, setMediaTabStatus] = useState<string | null>(null);
  const [mediaTabUploading, setMediaTabUploading] = useState(false);
  const [sectionVideoBusyKey, setSectionVideoBusyKey] = useState<string | null>(null);
  const [sectionVideoError, setSectionVideoError] = useState<string | null>(null);
  const [cloudinaryStatus, setCloudinaryStatus] = useState<CloudinaryStatus | null>(null);
  const [isMigratingToCloudinary, setIsMigratingToCloudinary] = useState(false);
  const [migrationMessage, setMigrationMessage] = useState<string | null>(null);
  const [migrationError, setMigrationError] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'media' && !cloudinaryStatus) {
      checkCloudinaryStatus().then(setCloudinaryStatus).catch(() => {});
    }
  }, [activeTab, cloudinaryStatus]);

  // User management states
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'customer' | 'admin'>('all');
  const [selectedUserForModal, setSelectedUserForModal] = useState<UserProfile | null>(null);
  const [userSuccessMsg, setUserSuccessMsg] = useState('');

  // Product CRUD states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');

  // Set of field keys explicitly omitted by admin for the active product
  const [omittedFields, setOmittedFields] = useState<Set<string>>(new Set());

  // Form field states
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('Automobiles & Cars');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [formCustomCategory, setFormCustomCategory] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formPrice, setFormPrice] = useState<number>(0);
  const [formOriginalPrice, setFormOriginalPrice] = useState<number>(0);
  const [formStock, setFormStock] = useState<number>(1);
  const [formCondition, setFormCondition] = useState<string>('Registered');
  const [formDescription, setFormDescription] = useState('');
  const [formSeller, setFormSeller] = useState('Unitworld Sarl');
  const [formLocation, setFormLocation] = useState('Victoria Island, Lagos');
  const [formSettlement, setFormSettlement] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formWarranty, setFormWarranty] = useState('100% Verified Quality Guarantee by Unitworld Sarl');
  const [formFeatured, setFormFeatured] = useState(true);
  const [formRating, setFormRating] = useState<number>(5.0);
  const [formReviewCount, setFormReviewCount] = useState<number>(1);

  // Gallery images & videos
  const [formImages, setFormImages] = useState<string[]>([]);
  const [formVideos, setFormVideos] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [isUploadingFormMedia, setIsUploadingFormMedia] = useState(false);
  const [productFormError, setProductFormError] = useState<string | null>(null);

  // Tags
  const [formTags, setFormTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');

  // Specs
  const [formSpecs, setFormSpecs] = useState<{ id: string; key: string; value: string }[]>([]);

  // Custom attributes
  const [formCustomAttributes, setFormCustomAttributes] = useState<{ id: string; key: string; value: string }[]>([]);

  // Add Admin form states
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<AdminUser['role']>('catalog_manager');
  const [newAdminDept, setNewAdminDept] = useState('Inventory & Catalog');
  const [adminSaving, setAdminSaving] = useState(false);

  // Gateway Settings (Backend Paystack Setup Section)
  const [paystackKey, setPaystackKey] = useState(gatewaySettings.paystackPublicKey || '');
  const [paystackSecretKey, setPaystackSecretKey] = useState(gatewaySettings.paystackSecretKey || '');
  const [paystackActive, setPaystackActive] = useState(gatewaySettings.paystackEnabled || false);
  const [merchantEmail, setMerchantEmail] = useState(gatewaySettings.merchantEmail || 'payments@unit-world-sarl.com');
  const [merchantBusinessName, setMerchantBusinessName] = useState(gatewaySettings.merchantBusinessName || 'UNITWORLD SARL GLOBAL COMMERCE');
  const [webhookUrl, setWebhookUrl] = useState(gatewaySettings.webhookUrl || 'https://api.unit-world-sarl.com/webhook/paystack');
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [bankName, setBankName] = useState(gatewaySettings.bankAccountDetails?.bankName || 'Guaranty Trust Bank (GTBank)');
  const [accountName, setAccountName] = useState(gatewaySettings.bankAccountDetails?.accountName || 'UNITWORLD SARL GLOBAL COMMERCE');
  const [accountNumber, setAccountNumber] = useState(gatewaySettings.bankAccountDetails?.accountNumber || '0284729104');

  // Brand Settings
  const [brandLogoUrl, setBrandLogoUrl] = useState(brandSettings.logoUrl || DEFAULT_BRAND_LOGO);
  const [brandNameState, setBrandNameState] = useState(brandSettings.brandName);
  const [brandTagline, setBrandTagline] = useState(brandSettings.tagline);
  const [brandPhone, setBrandPhone] = useState(brandSettings.supportPhone);
  const [brandEmail, setBrandEmail] = useState(brandSettings.supportEmail);
  const [brandWhatsApp, setBrandWhatsApp] = useState(brandSettings.whatsappNumber);
  const [brandAddress, setBrandAddress] = useState(brandSettings.address);

  useEffect(() => {
    setPaystackKey(gatewaySettings.paystackPublicKey || '');
    setPaystackSecretKey(gatewaySettings.paystackSecretKey || '');
    setPaystackActive(gatewaySettings.paystackEnabled || false);
    setMerchantEmail(gatewaySettings.merchantEmail || 'payments@unit-world-sarl.com');
    setMerchantBusinessName(gatewaySettings.merchantBusinessName || 'UNITWORLD SARL GLOBAL COMMERCE');
    setWebhookUrl(gatewaySettings.webhookUrl || 'https://api.unit-world-sarl.com/webhook/paystack');
    setBankName(gatewaySettings.bankAccountDetails?.bankName || 'Guaranty Trust Bank (GTBank)');
    setAccountName(gatewaySettings.bankAccountDetails?.accountName || 'UNITWORLD SARL GLOBAL COMMERCE');
    setAccountNumber(gatewaySettings.bankAccountDetails?.accountNumber || '0284729104');
  }, [gatewaySettings]);

  useEffect(() => {
    setBrandLogoUrl(brandSettings.logoUrl || DEFAULT_BRAND_LOGO);
    setBrandNameState(brandSettings.brandName);
    setBrandTagline(brandSettings.tagline);
    setBrandPhone(brandSettings.supportPhone);
    setBrandEmail(brandSettings.supportEmail);
    setBrandWhatsApp(brandSettings.whatsappNumber);
    setBrandAddress(brandSettings.address);
  }, [brandSettings]);

  // Order fulfillment state
  const [statusNote, setStatusNote] = useState('');

  // Admin dedicated login state
  const [adminLoginEmail, setAdminLoginEmail] = useState('');
  const [adminLoginPassword, setAdminLoginPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);
  const [adminAuthMode, setAdminAuthMode] = useState<'signin' | 'signup'>('signin');
  const [adminSignupName, setAdminSignupName] = useState('');
  const [adminSignupPhone, setAdminSignupPhone] = useState('');
  const [adminAuthSuccessMsg, setAdminAuthSuccessMsg] = useState<string | null>(null);

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginLoading(true);
    setAdminLoginError(null);
    setAdminAuthSuccessMsg(null);

    const emailTrimmed = adminLoginEmail.trim().toLowerCase();

    // 1. Sign Up Flow
    if (adminAuthMode === 'signup') {
      if (!adminSignupName.trim()) {
        setAdminLoginLoading(false);
        setAdminLoginError('Please enter your full name.');
        return;
      }
      if (!emailTrimmed) {
        setAdminLoginLoading(false);
        setAdminLoginError('Please enter a valid email address.');
        return;
      }
      if (adminLoginPassword.length < 6) {
        setAdminLoginLoading(false);
        setAdminLoginError('Password must be at least 6 characters.');
        return;
      }

      try {
        const existing = await findUserByEmail(emailTrimmed);
        if (existing || (await isAuthorizedAdminEmail(emailTrimmed))) {
          setAdminLoginLoading(false);
          setAdminLoginError('An account with this email address already exists. Please switch to Sign In.');
          return;
        }

        let uid = `usr-${Date.now()}`;
        let firebaseCreated = false;
        try {
          const res = await createUserWithEmailAndPassword(auth, emailTrimmed, adminLoginPassword);
          uid = res.user.uid;
          firebaseCreated = true;
        } catch (fbErr: any) {
          if (fbErr.code === 'auth/email-already-in-use') {
            setAdminLoginLoading(false);
            setAdminLoginError('An account with this email address already exists. Please switch to Sign In.');
            return;
          }
          if (fbErr.code === 'auth/weak-password' || fbErr.code === 'auth/invalid-email') {
            setAdminLoginLoading(false);
            setAdminLoginError(fbErr.message || 'Please check your email and password format.');
            return;
          }
        }

        if (!firebaseCreated) {
          await registerUserCredential(emailTrimmed, adminLoginPassword);
        }

        const newProfile: UserProfile = {
          uid,
          email: emailTrimmed,
          displayName: adminSignupName.trim(),
          phone: adminSignupPhone.trim() || undefined,
          role: 'customer',
          mfaEnabled: false,
          preferences: {
            currency: 'NGN',
            emailNotifications: true,
            smsNotifications: true,
            whatsappAlerts: true,
          },
          addresses: [],
          createdAt: new Date().toISOString(),
        };

        await saveUserProfile(newProfile);
        setAdminLoginLoading(false);
        setAdminAuthSuccessMsg('Account registered successfully! You can now sign in.');
        setAdminAuthMode('signin');
      } catch (err: any) {
        setAdminLoginLoading(false);
        setAdminLoginError(err.message || 'Failed to register account. Please try again.');
      }
      return;
    }

    // 2. Sign In Flow
    if (!emailTrimmed) {
      setAdminLoginLoading(false);
      setAdminLoginError('Please enter your email address.');
      return;
    }
    if (!adminLoginPassword) {
      setAdminLoginLoading(false);
      setAdminLoginError('Please enter your password.');
      return;
    }

    try {
      // Verify executive administrator credentials via one-way SHA-256 digest
      const matchesAdminSecret = await verifyAdminCredentials(emailTrimmed, adminLoginPassword);
      if (matchesAdminSecret) {
        const adminUid = 'user-exec-admin';

        const existingAdmin = await findUserByEmail(emailTrimmed);
        const adminProfile: UserProfile = existingAdmin
          ? {
              ...existingAdmin,
              uid: adminUid,
              role: 'admin',
              lastLoginAt: new Date().toISOString(),
            }
          : {
              uid: adminUid,
              email: emailTrimmed,
              displayName: 'Executive Administrator',
              role: 'admin',
              mfaEnabled: false,
              preferences: {
                currency: 'NGN',
                emailNotifications: true,
                smsNotifications: true,
                whatsappAlerts: true,
              },
              addresses: [
                {
                  id: 'addr-1',
                  fullName: 'Unitworld Operations',
                  phone: '07070554285',
                  street: '14B Admiralty Way, Lekki Phase 1',
                  city: 'Lagos',
                  state: 'Lagos State',
                  isDefault: true,
                },
              ],
              createdAt: '2025-01-10T08:30:00.000Z',
              lastLoginAt: new Date().toISOString(),
            };

        await saveUserProfile(adminProfile);
        setAdminLoginLoading(false);
        if (onAdminLoginSuccess) {
          onAdminLoginSuccess(adminProfile);
        }
        return;
      }

      // Otherwise verify password via Firebase Auth or registered local credentials
      let authenticatedUid: string | null = null;
      try {
        const res = await signInWithEmailAndPassword(auth, emailTrimmed, adminLoginPassword);
        authenticatedUid = res.user.uid;
      } catch (fbErr: any) {
        const validLocal = await verifyUserCredential(emailTrimmed, adminLoginPassword);
        if (!validLocal) {
          setAdminLoginLoading(false);
          if (fbErr?.code === 'auth/user-not-found') {
            setAdminLoginError('No account found with this email. Please click "Create Account" above to register first.');
          } else {
            setAdminLoginError('Incorrect email or password. Please verify your credentials.');
          }
          return;
        }
      }

      const existingUser = await findUserByEmail(emailTrimmed);
      if (!existingUser && !authenticatedUid) {
        setAdminLoginLoading(false);
        setAdminLoginError('No account found with this email. Please click "Create Account" above to register first.');
        return;
      }

      const isAdmin = (await isAuthorizedAdminEmail(emailTrimmed)) || existingUser?.role === 'admin';
      if (!isAdmin) {
        setAdminLoginLoading(false);
        setAdminLoginError('This account does not have administrator privileges. Please sign in with an executive administrator account.');
        return;
      }

      const activeAdmin: UserProfile = existingUser
        ? {
            ...existingUser,
            uid: authenticatedUid || existingUser.uid,
            role: 'admin',
            lastLoginAt: new Date().toISOString(),
          }
        : {
            uid: authenticatedUid || `adm-${Date.now()}`,
            email: emailTrimmed,
            displayName: 'Executive Administrator',
            role: 'admin',
            mfaEnabled: false,
            preferences: {
              currency: 'NGN',
              emailNotifications: true,
              smsNotifications: true,
              whatsappAlerts: true,
            },
            addresses: [],
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
          };

      await saveUserProfile(activeAdmin);
      setAdminLoginLoading(false);
      if (onAdminLoginSuccess) {
        onAdminLoginSuccess(activeAdmin);
      }
    } catch (err: any) {
      setAdminLoginLoading(false);
      setAdminLoginError(err.message || 'Authentication failed. Please verify your credentials.');
    }
  };

  const handleAdminGoogleSignIn = async () => {
    setAdminLoginLoading(true);
    setAdminLoginError(null);
    setAdminAuthSuccessMsg(null);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const user = res.user;
      const userEmail = (user.email || '').trim().toLowerCase();
      const existingProfile = await getUserProfile(user.uid);
      const isAdmin = (await isAuthorizedAdminEmail(userEmail)) || existingProfile?.role === 'admin';

      if (!isAdmin) {
        await signOut(auth).catch(() => {});
        setAdminLoginLoading(false);
        setAdminLoginError('This Google account does not have administrator privileges.');
        return;
      }

      const adminProfile: UserProfile = existingProfile
        ? {
            ...existingProfile,
            uid: user.uid,
            email: userEmail || existingProfile.email,
            displayName: user.displayName || existingProfile.displayName,
            role: 'admin',
            lastLoginAt: new Date().toISOString(),
          }
        : {
            uid: user.uid,
            email: userEmail,
            displayName: user.displayName || 'Executive Administrator',
            role: 'admin',
            mfaEnabled: false,
            preferences: {
              currency: 'NGN',
              emailNotifications: true,
              smsNotifications: true,
              whatsappAlerts: true,
            },
            addresses: [],
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
          };

      await saveUserProfile(adminProfile);
      if (onAdminLoginSuccess) {
        onAdminLoginSuccess(adminProfile);
      }
    } catch (err: any) {
      setAdminLoginError(err?.message || 'Google Sign-In failed or was cancelled.');
    } finally {
      setAdminLoginLoading(false);
    }
  };

  if (!isOpen) return null;

  // Toggle Omission for any field
  const toggleOmitField = (fieldName: string) => {
    setOmittedFields((prev) => {
      const next = new Set(prev);
      if (next.has(fieldName)) {
        next.delete(fieldName);
      } else {
        next.add(fieldName);
      }
      return next;
    });
  };

  const isOmitted = (fieldName: string) => omittedFields.has(fieldName);

  const handleSyncCatalog = async () => {
    setIsSyncing(true);
    try {
      await onSyncCatalogToDb();
      setSyncSuccessMsg('All catalog items and verified real product images were successfully synchronized to Firestore database!');
      setTimeout(() => setSyncSuccessMsg(''), 6000);
    } catch (err) {
      console.error('Sync error:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveBrandSettings({
      logoUrl: brandLogoUrl || DEFAULT_BRAND_LOGO,
      brandName: brandNameState,
      tagline: brandTagline,
      supportPhone: brandPhone,
      supportEmail: brandEmail,
      whatsappNumber: brandWhatsApp,
      address: brandAddress,
      sectionVideos: brandSettings.sectionVideos || {},
    });
    setSyncSuccessMsg('Official Unitworld brand settings & logo were saved to Firebase database!');
    setTimeout(() => setSyncSuccessMsg(''), 5000);
  };

  // Add new admin handler
  const handleAddNewAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim() || !newAdminName.trim()) return;

    setAdminSaving(true);
    const newAdminObj: AdminUser = {
      id: `admin-${Date.now()}`,
      email: newAdminEmail.trim().toLowerCase(),
      name: newAdminName.trim(),
      role: newAdminRole,
      department: newAdminDept.trim() || 'General Operations',
      addedAt: new Date().toISOString(),
      isActive: true,
    };

    try {
      await onAddAdmin(newAdminObj);
      setSyncSuccessMsg(`Administrator ${newAdminObj.name} (${newAdminObj.email}) granted ${newAdminObj.role} privileges!`);
      setNewAdminName('');
      setNewAdminEmail('');
      setTimeout(() => setSyncSuccessMsg(''), 5000);
    } catch (err) {
      console.error('Failed to add admin:', err);
    } finally {
      setAdminSaving(false);
    }
  };

  // Analytics Metrics
  const totalRevenue = orders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.totalAmount : 0), 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.orderStatus === 'pending' || o.orderStatus === 'processing').length;
  const lowStockCount = products.filter(p => p.stock !== undefined && p.stock <= 2).length;
  const totalInventoryUnits = products.reduce((sum, p) => sum + (p.stock || 0), 0);

  // Category breakdown
  const categorySales: Record<string, number> = {};
  orders.forEach(o => {
    o.items.forEach(item => {
      categorySales[item.category] = (categorySales[item.category] || 0) + item.price * item.quantity;
    });
  });

  // Images helpers
  const handleAddImage = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    if (!formImages.includes(trimmed)) {
      setFormImages(prev => [...prev, trimmed]);
    }
    setNewImageUrl('');
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingFormMedia(true);
    setProductFormError(null);
    try {
      for (const file of Array.from(files)) {
        try {
          const processed = await processMediaFile(file);
          if (processed && processed.url) {
            if (processed.isVideo) {
              setFormVideos((prev) => prev.includes(processed.url) ? prev : [...prev, processed.url]);
            } else {
              setFormImages((prev) => prev.includes(processed.url) ? prev : [...prev, processed.url]);
            }
          }
        } catch (err: any) {
          console.error('Failed to compress and process media:', err);
          setProductFormError(err?.message || `Failed to process "${file.name}".`);
        }
      }
    } finally {
      setIsUploadingFormMedia(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormImages(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleRemoveVideo = (index: number) => {
    setFormVideos(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleSetPrimaryImage = (index: number) => {
    if (index <= 0) return;
    setFormImages(prev => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      return [item, ...copy];
    });
  };

  const handleMoveImage = (index: number, direction: 'left' | 'right') => {
    const targetIdx = direction === 'left' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= formImages.length) return;
    setFormImages(prev => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  // Tags helpers
  const handleAddTag = () => {
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    if (!formTags.includes(trimmed)) {
      setFormTags(prev => [...prev, trimmed]);
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormTags(prev => prev.filter(t => t !== tagToRemove));
  };

  const handleClearAllTags = () => {
    setFormTags([]);
    toggleOmitField('tags');
  };

  // Dynamic Specs helpers
  const handleAddSpec = (key = '', value = '') => {
    setFormSpecs(prev => [
      ...prev,
      { id: `spec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, key, value }
    ]);
  };

  const handleUpdateSpec = (id: string, field: 'key' | 'value', val: string) => {
    setFormSpecs(prev => prev.map(s => s.id === id ? { ...s, [field]: val } : s));
  };

  const handleRemoveSpec = (id: string) => {
    setFormSpecs(prev => prev.filter(s => s.id !== id));
  };

  const handleClearAllSpecs = () => {
    setFormSpecs([]);
    toggleOmitField('specs');
  };

  // Custom attributes helpers
  const handleAddCustomAttribute = () => {
    setFormCustomAttributes(prev => [
      ...prev,
      { id: `attr-${Date.now()}`, key: '', value: '' }
    ]);
  };

  const handleUpdateCustomAttribute = (id: string, field: 'key' | 'value', val: string) => {
    setFormCustomAttributes(prev => prev.map(a => a.id === id ? { ...a, [field]: val } : a));
  };

  const handleRemoveCustomAttribute = (id: string) => {
    setFormCustomAttributes(prev => prev.filter(a => a.id !== id));
  };

  const handleGenerateSku = () => {
    const prefix = isCustomCategory && formCustomCategory 
      ? formCustomCategory.slice(0, 3).toUpperCase() 
      : formCategory.slice(0, 3).toUpperCase();
    setFormSku(`UW-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const handleStartCreate = () => {
    setEditingProduct(null);
    setProductFormError(null);
    setFormTitle('');
    setFormCategory('Automobiles & Cars');
    setIsCustomCategory(false);
    setFormCustomCategory('');
    setFormSku(`UW-CAR-${Math.floor(1000 + Math.random() * 9000)}`);
    setFormPrice(0);
    setFormOriginalPrice(0);
    setFormStock(1);
    setFormCondition('Registered');
    setFormDescription('');
    setFormSeller('Unitworld Sarl');
    setFormLocation('Victoria Island, Lagos');
    setFormSettlement('');
    setFormBrand('');
    setFormWarranty('100% Verified Quality Guarantee by Unitworld Sarl');
    setFormFeatured(true);
    setFormRating(5.0);
    setFormReviewCount(1);
    setFormImages(['/assets/images/car_landcruiser_vxr_1790462842346.jpg']);
    setFormVideos([]);
    setNewImageUrl('');
    setFormTags(['Verified', 'In Stock']);
    setNewTagInput('');
    setFormSpecs([
      { id: `spec-1-${Date.now()}`, key: 'Condition', value: 'Physical inspection verified, grade A+' },
      { id: `spec-2-${Date.now()}`, key: 'Warranty & Inspection', value: '100% Verified Quality Guarantee by Unitworld Sarl' }
    ]);
    setFormCustomAttributes([]);

    // Default omitted fields for fresh creation
    setOmittedFields(new Set(['settlementFee', 'brand', 'originalPrice']));
    setIsCreatingProduct(true);
  };

  const handleStartEdit = (prod: Product) => {
    setEditingProduct(prod);
    setFormTitle(prod.title || '');
    
    const isStd = CATEGORIES.some(c => c.name === prod.category && c.name !== 'All Departments');
    if (isStd) {
      setFormCategory(prod.category);
      setIsCustomCategory(false);
      setFormCustomCategory('');
    } else {
      setFormCategory('Custom');
      setIsCustomCategory(true);
      setFormCustomCategory(prod.category || '');
    }

    setFormSku(prod.sku || `UW-${Date.now().toString().slice(-5)}`);
    setFormPrice(prod.price || 0);
    setFormOriginalPrice(prod.originalPrice || 0);
    setFormStock(prod.stock ?? 1);
    setFormCondition(prod.condition || 'Brand New');
    setFormDescription(prod.description || '');
    setFormSeller(prod.seller || 'Unitworld Direct');
    setFormLocation(prod.location || '');
    setFormSettlement(prod.settlementFee || '');
    setFormBrand(prod.brand || '');
    setFormWarranty(prod.warranty || '100% Verified Quality Guarantee by Unitworld Sarl');
    setFormFeatured(prod.featured ?? false);
    setFormRating(prod.rating ?? 5.0);
    setFormReviewCount(prod.reviewCount ?? 1);

    setProductFormError(null);

    // Images & videos gallery
    setFormImages(prod.images && prod.images.length > 0 ? [...prod.images] : []);
    setFormVideos(prod.videos && prod.videos.length > 0 ? [...prod.videos] : []);
    setNewImageUrl('');

    // Tags
    setFormTags(prod.tags && prod.tags.length > 0 ? [...prod.tags] : []);
    setNewTagInput('');

    // Specs
    if (prod.specs && Object.keys(prod.specs).length > 0) {
      const specsArr = Object.entries(prod.specs).map(([k, v], idx) => ({
        id: `spec-${idx}-${Date.now()}`,
        key: k,
        value: v
      }));
      setFormSpecs(specsArr);
    } else {
      setFormSpecs([]);
    }

    setFormCustomAttributes([]);

    // Set omitted fields: either from prod.omittedFields, or auto-detect undefined/empty optional fields
    const omitted = new Set<string>(prod.omittedFields || []);
    if (!prod.originalPrice) omitted.add('originalPrice');
    if (!prod.settlementFee) omitted.add('settlementFee');
    if (!prod.location) omitted.add('location');
    if (!prod.brand) omitted.add('brand');
    if (!prod.warranty) omitted.add('warranty');
    if (!prod.description) omitted.add('description');
    if (!prod.condition) omitted.add('condition');
    if (prod.stock === undefined) omitted.add('stock');
    if (prod.rating === undefined) omitted.add('rating');
    if (!prod.tags || prod.tags.length === 0) omitted.add('tags');
    if (!prod.specs || Object.keys(prod.specs).length === 0) omitted.add('specs');

    setOmittedFields(omitted);
    setIsCreatingProduct(false);
  };

  const handleSaveProductForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingProduct) return;

    setProductFormError(null);

    const trimmedTitle = formTitle.trim();
    if (!trimmedTitle) {
      setProductFormError('Please enter a Product Title before publishing.');
      return;
    }

    const finalCategory = isCustomCategory
      ? formCustomCategory.trim()
      : formCategory;

    if (!finalCategory) {
      setProductFormError('Please enter a Custom Department Category name.');
      return;
    }

    const parsedPrice = Number(formPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setProductFormError('Please enter a valid Selling Price (0 or higher).');
      return;
    }

    setIsSavingProduct(true);

    try {
      const now = new Date().toISOString();

      // Assemble specs record (omit empty rows)
      const specsRecord: Record<string, string> = {};
      if (!omittedFields.has('specs')) {
        formSpecs.forEach(s => {
          const k = s.key.trim();
          const v = s.value.trim();
          if (k && v) {
            specsRecord[k] = v;
          }
        });
        formCustomAttributes.forEach(a => {
          const k = a.key.trim();
          const v = a.value.trim();
          if (k && v) {
            specsRecord[k] = v;
          }
        });
      }

      // Include any pending image URL or tag the user typed without clicking "+ Add"
      const mergedImages = [...formImages];
      const pendingImg = newImageUrl.trim();
      if (pendingImg && !mergedImages.includes(pendingImg)) {
        mergedImages.push(pendingImg);
      }

      const isUploadedVideoUri = (u: string) => u.startsWith('idb:video:') || u.startsWith('fs:video:');
      let finalImages: string[] = mergedImages.length > 0
        ? mergedImages.filter(img => !isUploadedVideoUri(img))
        : ['/assets/images/hero_marketplace_banner.jpg'];

      const mergedVideos = [
        ...formVideos,
        ...mergedImages.filter(isUploadedVideoUri)
      ].filter((v, idx, arr) => arr.indexOf(v) === idx);

      const mergedTags = [...formTags];
      const pendingTag = newTagInput.trim();
      if (pendingTag && !mergedTags.includes(pendingTag)) {
        mergedTags.push(pendingTag);
      }

      const omittedArray = Array.from(omittedFields);

      const buildPayload = (imgs: string[]): Product => ({
        id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
        title: trimmedTitle,
        category: finalCategory,
        price: parsedPrice,
        images: imgs,
        videos: mergedVideos.length > 0 ? mergedVideos : undefined,
        omittedFields: omittedArray,

        sku: !omittedFields.has('sku') && formSku.trim() ? formSku.trim() : undefined,
        originalPrice: !omittedFields.has('originalPrice') && Number(formOriginalPrice) > 0 ? Number(formOriginalPrice) : undefined,
        stock: !omittedFields.has('stock') ? (Number.isFinite(Number(formStock)) ? Math.max(0, Number(formStock)) : 0) : undefined,
        condition: !omittedFields.has('condition') && formCondition ? formCondition : undefined,
        description: !omittedFields.has('description') && formDescription.trim() ? formDescription.trim() : undefined,
        seller: !omittedFields.has('seller') && formSeller.trim() ? formSeller.trim() : undefined,
        location: !omittedFields.has('location') && formLocation.trim() ? formLocation.trim() : undefined,
        settlementFee: !omittedFields.has('settlementFee') && formSettlement.trim() ? formSettlement.trim() : undefined,
        brand: !omittedFields.has('brand') && formBrand.trim() ? formBrand.trim() : undefined,
        warranty: !omittedFields.has('warranty') && formWarranty.trim() ? formWarranty.trim() : undefined,
        featured: !omittedFields.has('featured') ? formFeatured : undefined,
        rating: !omittedFields.has('rating') ? (Number.isFinite(Number(formRating)) ? Math.min(5, Math.max(1, Number(formRating))) : 5.0) : undefined,
        reviewCount: !omittedFields.has('reviewCount') ? (Number.isFinite(Number(formReviewCount)) ? Math.max(0, Number(formReviewCount)) : 1) : undefined,
        tags: !omittedFields.has('tags') && mergedTags.length > 0 ? mergedTags : undefined,
        specs: !omittedFields.has('specs') && Object.keys(specsRecord).length > 0 ? specsRecord : undefined,

        createdAt: editingProduct ? editingProduct.createdAt : now,
        updatedAt: now,
      });

      let productPayload = buildPayload(finalImages);

      // Guard against Firestore's 1MB document limit when multiple images are uploaded as base64 data URLs
      const estimateBytes = (obj: unknown) => new TextEncoder().encode(JSON.stringify(obj)).length;
      if (estimateBytes(productPayload) > 850_000) {
        finalImages = await Promise.all(finalImages.map((img) => recompressDataUrl(img, 900, 0.65)));
        productPayload = buildPayload(finalImages);
      }
      if (estimateBytes(productPayload) > 900_000) {
        finalImages = await Promise.all(finalImages.map((img) => recompressDataUrl(img, 680, 0.52)));
        productPayload = buildPayload(finalImages);
      }
      if (estimateBytes(productPayload) > 980_000) {
        setProductFormError('Uploaded images exceed the 1MB database document limit. Please remove some uploaded photos or use image URLs.');
        setIsSavingProduct(false);
        return;
      }

      if (editingProduct) {
        await onUpdateProduct(editingProduct.id, productPayload);
        setSyncSuccessMsg(`Product "${trimmedTitle}" updated in Firestore database!`);
        setEditingProduct(null);
      } else {
        await onCreateProduct(productPayload);
        setProductSearch('');
        setSelectedCategoryFilter('All');
        setSyncSuccessMsg(`Product "${trimmedTitle}" created and saved to Firestore database!`);
        setIsCreatingProduct(false);
      }

      setNewImageUrl('');
      setNewTagInput('');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      setTimeout(() => setSyncSuccessMsg(''), 6000);
    } catch (err: any) {
      console.error('Failed to save product:', err);
      let readableMessage = err?.message || 'Failed to save product to Firestore.';
      try {
        const parsed = JSON.parse(readableMessage);
        if (parsed?.error) {
          readableMessage = parsed.error;
        }
      } catch {
        // Not JSON, keep message as-is
      }
      setProductFormError(`Could not save product: ${readableMessage}`);
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: GatewaySettings = {
      paystackPublicKey: paystackKey.trim(),
      paystackSecretKey: paystackSecretKey.trim(),
      paystackEnabled: paystackActive,
      currency: 'NGN',
      merchantEmail: merchantEmail.trim(),
      merchantBusinessName: merchantBusinessName.trim(),
      webhookUrl: webhookUrl.trim(),
      bankAccountDetails: {
        bankName,
        accountName,
        accountNumber,
      }
    };
    await onSaveGatewaySettings(updated);
    setSyncSuccessMsg('Paystack Merchant Setup & Corporate Bank Settings saved to Firestore database!');
    setTimeout(() => setSyncSuccessMsg(''), 5000);
  };

  const filteredProducts = products
    .filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(productSearch.toLowerCase()) ||
                            (p.sku && p.sku.toLowerCase().includes(productSearch.toLowerCase()));
      const matchesCat = selectedCategoryFilter === 'All' || p.category === selectedCategoryFilter;
      return matchesSearch && matchesCat;
    })
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  // Check if current user has approved administrative access
  const isSuperAdmin = currentUser?.role === 'admin';

  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between p-4 sm:p-8 font-sans">
        {/* Top bar */}
        <div className="max-w-4xl mx-auto w-full flex items-center justify-between py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0284C7] text-white font-black flex items-center justify-center shadow-md shadow-sky-500/20 text-sm">
              ERP
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black tracking-tight flex items-center gap-2 text-slate-900">
                <span>UNITWORLD SARL</span>
                <span className="text-[10px] bg-sky-100 text-[#0284C7] border border-sky-300 px-2 py-0.5 rounded-full font-bold font-mono">
                  unit-world-sarl.com
                </span>
              </h1>
              <p className="text-[11px] text-slate-500">Executive Management & Administration Dashboard</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Storefront</span>
          </button>
        </div>

        {/* Center Auth Card - Standard Clean Sign In Experience */}
        <div className="max-w-md mx-auto w-full my-8 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-sky-400" />
              <div>
                <h2 className="text-sm sm:text-base font-black uppercase tracking-tight">
                  {adminAuthMode === 'signup' ? 'Create Customer Account' : 'Sign In to Unitworld'}
                </h2>
                <p className="text-[10px] text-slate-400 font-medium">unit-world-sarl.com • Secure Access</p>
              </div>
            </div>
          </div>

          {/* Tab Toggle: Sign In vs Create Account */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setAdminAuthMode('signin');
                setAdminLoginError(null);
                setAdminAuthSuccessMsg(null);
              }}
              className={`py-3 text-center transition-colors cursor-pointer border-b-2 ${
                adminAuthMode === 'signin'
                  ? 'border-[#0284C7] text-[#0284C7] bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminAuthMode('signup');
                setAdminLoginError(null);
                setAdminAuthSuccessMsg(null);
              }}
              className={`py-3 text-center transition-colors cursor-pointer border-b-2 ${
                adminAuthMode === 'signup'
                  ? 'border-[#0284C7] text-[#0284C7] bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form Body */}
          <div className="p-5 sm:p-6 space-y-4">
            {adminLoginError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{adminLoginError}</span>
              </div>
            )}

            {adminAuthSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{adminAuthSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleAdminLoginSubmit} className="space-y-3.5 text-xs">
              {adminAuthMode === 'signup' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Samuel Adekunle"
                      value={adminSignupName}
                      onChange={(e) => {
                        setAdminSignupName(e.target.value);
                        if (adminLoginError) setAdminLoginError(null);
                      }}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-sky-500 font-medium"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    placeholder="name@unit-world-sarl.com"
                    value={adminLoginEmail}
                    onChange={(e) => {
                      setAdminLoginEmail(e.target.value);
                      if (adminLoginError) setAdminLoginError(null);
                    }}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-sky-500 font-medium"
                  />
                </div>
              </div>

              {adminAuthMode === 'signup' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Phone Number (Optional)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="tel"
                      placeholder="+234 800 000 0000"
                      value={adminSignupPhone}
                      onChange={(e) => {
                        setAdminSignupPhone(e.target.value);
                        if (adminLoginError) setAdminLoginError(null);
                      }}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-sky-500 font-medium"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={adminLoginPassword}
                    onChange={(e) => {
                      setAdminLoginPassword(e.target.value);
                      if (adminLoginError) setAdminLoginError(null);
                    }}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-sky-500 font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={adminLoginLoading}
                className="w-full py-2.5 bg-[#0284C7] hover:bg-[#0369a1] text-white font-bold rounded-xl text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {adminLoginLoading
                    ? 'Processing...'
                    : adminAuthMode === 'signup'
                    ? 'Create Customer Account'
                    : 'Sign In to Account'}
                </span>
              </button>
            </form>

            {adminAuthMode === 'signin' && (
              <>
                <div className="relative my-3">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-[10px]">
                    <span className="px-2 bg-white text-slate-400 font-bold uppercase tracking-wider">Or</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAdminGoogleSignIn}
                  disabled={adminLoginLoading}
                  className="w-full py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold rounded-xl text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span>Continue with Google</span>
                </button>
              </>
            )}

            <div className="mt-4 pt-3 border-t border-slate-100 text-center">
              <button
                onClick={onClose}
                className="text-xs text-slate-500 hover:text-sky-600 font-medium transition-colors cursor-pointer"
              >
                ← Return to Official Storefront
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="max-w-4xl mx-auto w-full py-4 text-center text-xs text-slate-500 border-t border-slate-200">
          Unitworld Sarl © 2026 • Official Executive Console • <span className="font-mono text-slate-600">unit-world-sarl.com</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col w-full text-slate-900 font-sans">
      <div className="w-full flex-1 flex flex-col">
        {/* Top Navbar of ERP Dashboard Page */}
        <header className="sticky top-0 z-30 px-4 sm:px-8 py-3.5 bg-slate-900 text-white border-b border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-500 text-slate-950 flex items-center justify-center font-black shadow-md shadow-sky-500/20">
              ERP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-black uppercase tracking-tight flex items-center gap-2 text-white">
                  <span>Unitworld Sarl</span>
                  <span className="text-[10px] bg-sky-500/20 text-sky-300 border border-sky-400/30 px-2 py-0.5 rounded-full font-bold font-mono">
                    unit-world-sarl.com
                  </span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full font-bold">
                    Executive ERP
                  </span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-400">
                Products (CRUD & Omissions), Galleries, Admins & Staff, Logistics, and Paystack Gateway
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-xl text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-medium text-slate-300">
                Admin: <strong className="text-white">{currentUser?.displayName || currentUser?.email || 'Executive Admin'}</strong>
              </span>
            </div>

            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-colors cursor-pointer border border-slate-700 shadow-xs"
              title="Return to Official Storefront"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Store</span>
            </button>

            {onAdminSignOut && (
              <button
                onClick={onAdminSignOut}
                className="flex items-center gap-1 px-3 py-2 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 hover:text-rose-200 border border-rose-500/30 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                title="Sign Out"
              >
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </header>

        {/* Global Notification Banner */}
        {syncSuccessMsg && (
          <div className="bg-emerald-600 text-white px-4 py-2.5 text-xs font-bold flex items-center justify-between animate-in fade-in">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {syncSuccessMsg}
            </span>
            <button onClick={() => setSyncSuccessMsg('')} className="p-0.5 hover:bg-emerald-700 rounded cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Navigation Navigation Bar (5 TABS) */}
        <div className="flex border-b border-slate-200 bg-slate-100 px-4 sm:px-6 overflow-x-auto">
          <button
            onClick={() => {
              setActiveTab('products');
              setEditingProduct(null);
              setIsCreatingProduct(false);
            }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'products'
                ? 'border-[#0284C7] text-[#0284C7] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Product Inventory ({products.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('bot');
              setEditingProduct(null);
              setIsCreatingProduct(false);
            }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'bot'
                ? 'border-[#0284C7] text-[#0284C7] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bot className="w-4 h-4 text-sky-600" />
            <span>AI Product Bot</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('media');
              setEditingProduct(null);
              setIsCreatingProduct(false);
            }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'media'
                ? 'border-[#0284C7] text-[#0284C7] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-4 h-4 text-amber-500" />
            <span>Upload Media & Galleries</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('orders');
              setEditingProduct(null);
              setIsCreatingProduct(false);
            }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'orders'
                ? 'border-[#0284C7] text-[#0284C7] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Orders & Dispatch ({orders.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('bookings');
              setEditingProduct(null);
              setIsCreatingProduct(false);
            }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'bookings'
                ? 'border-[#0284C7] text-[#0284C7] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wrench className="w-4 h-4 text-[#0284C7]" />
            <span>Service Bookings ({serviceBookings.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('users');
              setEditingProduct(null);
              setIsCreatingProduct(false);
            }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'users'
                ? 'border-[#0284C7] text-[#0284C7] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-sky-600" />
            <span>Users & Signups ({users.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('admins');
              setEditingProduct(null);
              setIsCreatingProduct(false);
            }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'admins'
                ? 'border-[#0284C7] text-[#0284C7] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Staff & Admin Roles ({admins.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('analytics');
              setEditingProduct(null);
              setIsCreatingProduct(false);
            }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'analytics'
                ? 'border-[#0284C7] text-[#0284C7] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Analytics & GMV</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('settings');
              setEditingProduct(null);
              setIsCreatingProduct(false);
            }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'settings'
                ? 'border-[#0284C7] text-[#0284C7] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Brand Logo & Paystack</span>
          </button>
        </div>

        {/* ERP Main Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50">
          {/* TAB: AI PRODUCT BOT */}
          {activeTab === 'bot' && (
            <ProductBotPanel
              onCreateProduct={async (newProduct) => {
                await onCreateProduct(newProduct);
                setProductSearch('');
                setSelectedCategoryFilter('All');
              }}
              onOpenInEditor={(botProduct) => {
                const alreadyPublished = products.some((p) => p.id === botProduct.id);
                handleStartEdit(botProduct);
                if (!alreadyPublished) {
                  setEditingProduct(null);
                  setIsCreatingProduct(true);
                }
                setActiveTab('products');
              }}
              onGoToInventory={() => {
                setProductSearch('');
                setSelectedCategoryFilter('All');
                setEditingProduct(null);
                setIsCreatingProduct(false);
                setActiveTab('products');
              }}
              onNotifySuccess={(msg) => {
                setSyncSuccessMsg(msg);
                setTimeout(() => setSyncSuccessMsg(''), 6000);
              }}
            />
          )}

          {/* TAB: MEDIA VAULT & GALLERIES (ADMIN BACKEND ONLY) */}
          {activeTab === 'media' && (() => {
            const currentSelectedProduct = products.find(p => p.id === (selectedMediaProductId || (products[0]?.id || ''))) || products[0];

            const handleMediaTabUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
              const files = e.target.files;
              if (!files || files.length === 0 || !currentSelectedProduct) return;

              setMediaTabUploading(true);
              setMediaTabStatus(`Processing & compressing ${files.length} media file(s)...`);

              const newImages = [...(currentSelectedProduct.images || [])];
              const newVideos = [...(currentSelectedProduct.videos || [])];

              try {
                for (const file of Array.from(files)) {
                  setMediaTabStatus(`Compressing and storing ${file.name}...`);
                  const processed = await processMediaFile(file);
                  if (processed.isVideo) {
                    if (!newVideos.includes(processed.url)) newVideos.unshift(processed.url);
                  } else {
                    if (!newImages.includes(processed.url)) newImages.unshift(processed.url);
                  }
                }

                await onUpdateProduct(currentSelectedProduct.id, {
                  images: newImages,
                  videos: newVideos,
                  updatedAt: new Date().toISOString()
                });

                setMediaTabStatus(`Successfully uploaded to ${currentSelectedProduct.title}!`);
                setTimeout(() => setMediaTabStatus(null), 4000);
              } catch (err: any) {
                console.error('Media upload error:', err);
                setMediaTabStatus(`Error: ${err?.message || 'Failed to upload media'}`);
              } finally {
                setMediaTabUploading(false);
                e.target.value = '';
              }
            };

            const handleRemoveMediaItem = async (urlToRemove: string, isVideo: boolean) => {
              if (!currentSelectedProduct) return;
              const newImages = (currentSelectedProduct.images || []).filter(u => u !== urlToRemove);
              const newVideos = (currentSelectedProduct.videos || []).filter(u => u !== urlToRemove);

              await onUpdateProduct(currentSelectedProduct.id, {
                images: newImages,
                videos: newVideos,
                updatedAt: new Date().toISOString()
              });
              setMediaTabStatus('Removed media item from product.');
              setTimeout(() => setMediaTabStatus(null), 3000);
            };

            const handleMakeCoverPhoto = async (imageUrl: string) => {
              if (!currentSelectedProduct) return;
              const currentImgs = (currentSelectedProduct.images || []).filter(u => u !== imageUrl);
              const newImages = [imageUrl, ...currentImgs];

              await onUpdateProduct(currentSelectedProduct.id, {
                images: newImages,
                updatedAt: new Date().toISOString()
              });
              setMediaTabStatus('Cover photo updated.');
              setTimeout(() => setMediaTabStatus(null), 3000);
            };

            return (
              <div className="space-y-6">
                {/* Header card */}
                <div className="p-5 bg-gradient-to-r from-slate-900 to-sky-950 text-white rounded-2xl shadow-md border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Upload className="w-6 h-6 text-amber-400" />
                      <h3 className="text-base font-black uppercase tracking-tight">
                        Backend Media Vault & Gallery Manager (Admins Only)
                      </h3>
                    </div>
                    <p className="text-xs text-slate-300 max-w-xl">
                      Upload high-resolution product pictures and 2MB max videos. All new photos and videos go straight to <strong>Cloudinary CDN</strong> so Firestore stores only tiny URLs (cutting daily database reads by over 90%).
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setBatchMediaInitialProduct(currentSelectedProduct?.id);
                      setIsBatchMediaOpen(true);
                    }}
                    className="py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-sm shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Launch Batch Uploader Modal</span>
                  </button>
                </div>

                {/* Cloudinary CDN Status & 1-Click Legacy Migration */}
                {(() => {
                  const productsNeedingMigration = products.filter(
                    (p) =>
                      (p.images || []).some(isInlineDatabaseMedia) ||
                      (p.videos || []).some(isInlineDatabaseMedia)
                  );
                  const inlineImageCount = products.reduce(
                    (acc, p) => acc + (p.images || []).filter(isInlineDatabaseMedia).length,
                    0
                  );
                  const inlineVideoCount = products.reduce(
                    (acc, p) => acc + (p.videos || []).filter(isInlineDatabaseMedia).length,
                    0
                  );
                  const sectionInlineKeys = Object.entries(brandSettings.sectionVideos || {})
                    .filter(([, url]) => isInlineDatabaseMedia(url))
                    .map(([k]) => k);
                  const totalInlineItems =
                    inlineImageCount + inlineVideoCount + sectionInlineKeys.length;

                  const handleMigrateAllToCloudinary = async () => {
                    setMigrationError(null);
                    setMigrationMessage(null);
                    setIsMigratingToCloudinary(true);
                    let migratedAssets = 0;
                    let updatedProducts = 0;
                    try {
                      for (const prod of productsNeedingMigration) {
                        const nextImages = [...(prod.images || [])];
                        const nextVideos = [...(prod.videos || [])];
                        let changed = false;

                        for (let i = 0; i < nextImages.length; i++) {
                          if (isInlineDatabaseMedia(nextImages[i])) {
                            const url = await migrateStoredMediaUrlToCloudinary(
                              nextImages[i],
                              'image',
                              'unitworld/products'
                            );
                            nextImages[i] = url;
                            migratedAssets++;
                            changed = true;
                            setMigrationMessage(
                              `Migrated ${migratedAssets}/${totalInlineItems} file(s) to Cloudinary...`
                            );
                          }
                        }

                        for (let i = 0; i < nextVideos.length; i++) {
                          if (isInlineDatabaseMedia(nextVideos[i])) {
                            const url = await migrateStoredMediaUrlToCloudinary(
                              nextVideos[i],
                              'video',
                              'unitworld/videos'
                            );
                            nextVideos[i] = url;
                            migratedAssets++;
                            changed = true;
                            setMigrationMessage(
                              `Migrated ${migratedAssets}/${totalInlineItems} file(s) to Cloudinary...`
                            );
                          }
                        }

                        if (changed) {
                          await onUpdateProduct(prod.id, {
                            images: nextImages,
                            videos: nextVideos,
                            updatedAt: new Date().toISOString(),
                          });
                          updatedProducts++;
                        }
                      }

                      if (sectionInlineKeys.length > 0) {
                        const nextSectionVideos = { ...(brandSettings.sectionVideos || {}) };
                        let secChanged = false;
                        for (const key of sectionInlineKeys) {
                          const current = nextSectionVideos[key];
                          if (current && isInlineDatabaseMedia(current)) {
                            nextSectionVideos[key] = await migrateStoredMediaUrlToCloudinary(
                              current,
                              'video',
                              'unitworld/sections'
                            );
                            migratedAssets++;
                            secChanged = true;
                            setMigrationMessage(
                              `Migrated ${migratedAssets}/${totalInlineItems} file(s) to Cloudinary...`
                            );
                          }
                        }
                        if (secChanged) {
                          await onSaveBrandSettings({
                            ...brandSettings,
                            sectionVideos: nextSectionVideos,
                          });
                        }
                      }

                      setMigrationMessage(
                        migratedAssets > 0
                          ? `Done! Moved ${migratedAssets} media file(s) across ${updatedProducts} product(s) to Cloudinary CDN.`
                          : 'All product and section media are already using lightweight URLs.'
                      );
                    } catch (err: any) {
                      setMigrationError(
                        err?.message || 'Cloudinary migration failed. Check your credentials and try again.'
                      );
                    } finally {
                      setIsMigratingToCloudinary(false);
                    }
                  };

                  return (
                    <div className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                cloudinaryStatus?.configured ? 'bg-emerald-500' : 'bg-amber-500'
                              }`}
                            />
                            <h4 className="text-sm font-black text-slate-900">
                              Cloudinary Media Storage{' '}
                              {cloudinaryStatus?.configured
                                ? `Connected${cloudinaryStatus.cloudName ? ` (${cloudinaryStatus.cloudName})` : ''}`
                                : 'Setup Required'}
                            </h4>
                          </div>
                          {cloudinaryStatus?.configured ? (
                            <p className="text-xs text-slate-600">
                              {totalInlineItems > 0
                                ? `Found ${inlineImageCount} inline photo(s), ${inlineVideoCount} product video(s), and ${sectionInlineKeys.length} section video(s) still inside Firestore. Move them to Cloudinary to shrink database reads by over 90%.`
                                : 'All loaded product photos and showcase videos are already stored as lightweight URLs.'}
                            </p>
                          ) : (
                            <p className="text-xs text-slate-600">
                              Add <code className="px-1 py-0.5 bg-slate-100 rounded text-[11px]">CLOUDINARY_CLOUD_NAME</code>,{' '}
                              <code className="px-1 py-0.5 bg-slate-100 rounded text-[11px]">CLOUDINARY_API_KEY</code>, and{' '}
                              <code className="px-1 py-0.5 bg-slate-100 rounded text-[11px]">CLOUDINARY_API_SECRET</code> in AI Studio Secrets and Vercel Environment Variables.
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => checkCloudinaryStatus().then(setCloudinaryStatus)}
                            disabled={isMigratingToCloudinary}
                            className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                          >
                            Recheck
                          </button>
                          {totalInlineItems > 0 && (
                            <button
                              type="button"
                              onClick={handleMigrateAllToCloudinary}
                              disabled={isMigratingToCloudinary || !cloudinaryStatus?.configured}
                              className="py-2 px-4 bg-[#0284C7] hover:bg-[#0369a1] disabled:bg-slate-300 text-white text-xs font-black rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${isMigratingToCloudinary ? 'animate-spin' : ''}`} />
                              <span>
                                {isMigratingToCloudinary
                                  ? 'Migrating...'
                                  : `Migrate ${totalInlineItems} to Cloudinary`}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      {migrationMessage && (
                        <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
                          {migrationMessage}
                        </div>
                      )}
                      {migrationError && (
                        <div className="text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg">
                          {migrationError}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Product Selection Bar */}
                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="w-full sm:w-auto flex-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Select Product to Manage Media:
                      </label>
                      <select
                        value={currentSelectedProduct?.id || ''}
                        onChange={(e) => setSelectedMediaProductId(e.target.value)}
                        className="w-full max-w-xl p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:border-sky-500"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            [{p.category}] {p.title} — {formatCurrency(p.price)} ({p.images?.length || 0} photos, {p.videos?.length || 0} videos)
                          </option>
                        ))}
                      </select>
                    </div>

                    {currentSelectedProduct && (
                      <div className="text-xs text-slate-500 sm:text-right">
                        <span className="font-mono text-slate-800 font-bold block">SKU: {currentSelectedProduct.sku || 'N/A'}</span>
                        <span className="text-[11px]">
                          {(currentSelectedProduct.images?.length || 0) + (currentSelectedProduct.videos?.length || 0)} Total Media Files
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {currentSelectedProduct && (
                  <div className="space-y-6">
                    {/* Upload Card */}
                    <div className="p-6 bg-white rounded-2xl border-2 border-dashed border-sky-300 hover:border-sky-500 bg-sky-50/20 transition-all text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
                        <Upload className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          Upload Photos & Videos for "{currentSelectedProduct.title}"
                        </h4>
                        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                          Select mobile photos (JPG, PNG, WEBP) or showcase videos (MP4, WebM, MOV — <strong>2MB max per video</strong>). Files upload straight to Cloudinary CDN and save lightweight URLs in Firestore.
                        </p>
                      </div>

                      <label className="inline-flex items-center gap-2 py-2.5 px-5 bg-[#0284C7] hover:bg-[#0369a1] text-white font-bold rounded-xl text-xs cursor-pointer shadow-sm transition-colors">
                        <Upload className="w-4 h-4" />
                        <span>Choose Photos / Videos from Device</span>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          multiple
                          disabled={mediaTabUploading}
                          onChange={handleMediaTabUpload}
                          className="hidden"
                        />
                      </label>

                      {mediaTabStatus && (
                        <div className="text-xs font-bold text-sky-800 bg-sky-100/80 py-2 px-4 rounded-lg max-w-md mx-auto animate-pulse">
                          {mediaTabStatus}
                        </div>
                      )}
                    </div>

                    {/* Existing Gallery Display */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-sky-600" />
                          <span>Current Product Gallery ({currentSelectedProduct.images?.length || 0} Photos, {currentSelectedProduct.videos?.length || 0} Videos)</span>
                        </h4>
                        <span className="text-[11px] text-slate-500">
                          Photo #1 is the Primary Cover display shown on store product cards.
                        </span>
                      </div>

                      {((currentSelectedProduct.images?.length || 0) + (currentSelectedProduct.videos?.length || 0) === 0) ? (
                        <div className="p-8 text-center text-slate-400 text-xs italic bg-slate-50 rounded-xl">
                          No media files uploaded yet for this product. Use the uploader above.
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                          {/* Videos first */}
                          {(currentSelectedProduct.videos || []).map((videoUrl, vIdx) => (
                            <div key={`vid-${vIdx}`} className="bg-slate-900 border border-slate-300 rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between">
                              <div className="relative aspect-[4/3] bg-black">
                                <MediaViewer url={videoUrl} isVideo={true} className="w-full h-full object-contain" />
                                <span className="absolute top-1.5 left-1.5 bg-red-600 text-white font-bold text-[9px] px-1.5 py-0.5 rounded shadow">
                                  Video #{vIdx + 1}
                                </span>
                              </div>
                              <div className="p-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                                <span className="text-[10px] text-slate-500 font-semibold truncate">Video Showcase</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMediaItem(videoUrl, true)}
                                  className="text-rose-600 hover:text-rose-800 p-1 text-xs cursor-pointer"
                                  title="Remove video"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}

                          {/* Images */}
                          {(currentSelectedProduct.images || []).map((imgUrl, imgIdx) => (
                            <div key={`img-${imgIdx}`} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between">
                              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                                <MediaViewer url={imgUrl} alt={`Photo ${imgIdx + 1}`} className="w-full h-full object-cover" />
                                {imgIdx === 0 ? (
                                  <span className="absolute top-1.5 left-1.5 bg-[#0284C7] text-white font-bold text-[9px] px-1.5 py-0.5 rounded shadow">
                                    Primary Cover
                                  </span>
                                ) : (
                                  <span className="absolute top-1.5 left-1.5 bg-black/70 text-white font-bold text-[9px] px-1.5 py-0.5 rounded">
                                    #{imgIdx + 1}
                                  </span>
                                )}
                              </div>
                              <div className="p-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                                {imgIdx > 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => handleMakeCoverPhoto(imgUrl)}
                                    className="text-[10px] text-sky-700 font-bold hover:underline cursor-pointer"
                                  >
                                    Set as Cover
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-0.5">
                                    <Check className="w-3 h-3" /> Cover
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMediaItem(imgUrl, false)}
                                  className="text-rose-600 hover:text-rose-800 p-1 text-xs cursor-pointer"
                                  title="Remove photo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Storefront Section Showcase Videos (2MB Max per Section) */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                        <Film className="w-4 h-4 text-rose-600" />
                        <span>Storefront Section Showcase Videos (2MB Max per Section)</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Optionally attach a 2MB max MP4/WebM/MOV highlight video to specific storefront sections. Visitors will see and play it directly inside that section.
                      </p>
                    </div>
                    <span className="text-[10px] font-black bg-sky-100 text-sky-800 px-2.5 py-1 rounded-full shrink-0">
                      Max 2MB / Video
                    </span>
                  </div>

                  {sectionVideoError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium">
                      {sectionVideoError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {STORE_VIDEO_SECTIONS.map((sec) => {
                      const currentVideoUrl = brandSettings.sectionVideos?.[sec.key] || '';
                      const isBusy = sectionVideoBusyKey === sec.key;

                      return (
                        <div
                          key={sec.key}
                          className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-xs font-bold text-slate-900">{sec.label}</span>
                              {currentVideoUrl && (
                                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                                  Active
                                </span>
                              )}
                            </div>

                            {currentVideoUrl ? (
                              <div className="relative aspect-video rounded-lg overflow-hidden bg-black border border-slate-300">
                                <MediaViewer
                                  url={currentVideoUrl}
                                  isVideo={true}
                                  controls={true}
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            ) : (
                              <div className="aspect-video rounded-lg border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-slate-400 text-[11px] p-3 text-center">
                                <Film className="w-5 h-5 mb-1 text-slate-300" />
                                <span>No video assigned to this section</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="flex-1 py-2 px-3 bg-[#0284C7] hover:bg-[#0369a1] text-white font-bold rounded-lg text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{isBusy ? 'Uploading...' : currentVideoUrl ? 'Replace (2MB Max)' : 'Upload Video (2MB Max)'}</span>
                              <input
                                type="file"
                                accept="video/mp4,video/webm,video/quicktime,video/*"
                                disabled={isBusy}
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  e.target.value = '';
                                  if (!file) return;
                                  setSectionVideoError(null);
                                  if (file.size > MAX_VIDEO_SIZE_BYTES) {
                                    setSectionVideoError(
                                      `Video "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(2)}MB. Maximum allowed video size is 2MB.`
                                    );
                                    return;
                                  }
                                  setSectionVideoBusyKey(sec.key);
                                  try {
                                    const processed = await processMediaFile(file, 'unitworld/sections');
                                    const nextVideos = {
                                      ...(brandSettings.sectionVideos || {}),
                                      [sec.key]: processed.url,
                                    };
                                    await onSaveBrandSettings({
                                      ...brandSettings,
                                      sectionVideos: nextVideos,
                                    });
                                    setMediaTabStatus(`Uploaded showcase video for "${sec.label}"!`);
                                    setTimeout(() => setMediaTabStatus(null), 4000);
                                  } catch (err: any) {
                                    setSectionVideoError(err?.message || 'Failed to upload section video.');
                                  } finally {
                                    setSectionVideoBusyKey(null);
                                  }
                                }}
                              />
                            </label>

                            {currentVideoUrl && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={async () => {
                                  setSectionVideoBusyKey(sec.key);
                                  setSectionVideoError(null);
                                  try {
                                    const nextVideos = {
                                      ...(brandSettings.sectionVideos || {}),
                                      [sec.key]: '',
                                    };
                                    await onSaveBrandSettings({
                                      ...brandSettings,
                                      sectionVideos: nextVideos,
                                    });
                                    setMediaTabStatus(`Removed video from "${sec.label}".`);
                                    setTimeout(() => setMediaTabStatus(null), 3000);
                                  } catch (err: any) {
                                    setSectionVideoError(err?.message || 'Failed to remove section video.');
                                  } finally {
                                    setSectionVideoBusyKey(null);
                                  }
                                }}
                                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg cursor-pointer"
                                title="Remove section video"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB 1: PRODUCT INVENTORY CRUD */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              {(isCreatingProduct || editingProduct) ? (
                <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                        <span>{editingProduct ? `Edit Product: ${editingProduct.title}` : 'Add New Product as Admin'}</span>
                        <span className="text-[10px] bg-sky-100 text-sky-800 px-2 py-0.5 rounded font-mono">
                          {editingProduct?.sku || 'NEW'}
                        </span>
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        You can edit every single field below and omit those you don't need with 1 click.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setEditingProduct(null);
                        setIsCreatingProduct(false);
                      }}
                      className="py-1.5 px-3 rounded-lg border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      Cancel & Return
                    </button>
                  </div>

                  <form onSubmit={handleSaveProductForm} noValidate className="space-y-6 text-xs">
                    {productFormError && (
                      <div className="p-3.5 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl flex items-start gap-2.5 text-xs font-semibold">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span>{productFormError}</span>
                      </div>
                    )}
                    {/* TOP ACTIVE FIELDS & OMISSION CONTROL CENTER */}
                    <div className="p-4 bg-sky-50/70 border border-sky-200 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sky-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <Sliders className="w-4 h-4 text-[#0284C7]" />
                          Product Field Inclusions & Omission Manager
                        </span>
                        <span className="text-[11px] text-sky-800 font-semibold">
                          Click any pill to toggle Include / Omit
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { key: 'description', label: 'Description' },
                          { key: 'originalPrice', label: 'Strike-through Price' },
                          { key: 'condition', label: 'Item Condition' },
                          { key: 'stock', label: 'Stock Quantity' },
                          { key: 'sku', label: 'SKU Code' },
                          { key: 'seller', label: 'Direct Seller Label' },
                          { key: 'location', label: 'Inspection Hub / Location' },
                          { key: 'settlementFee', label: 'Handling / Docs Badge' },
                          { key: 'brand', label: 'Brand / Manufacturer' },
                          { key: 'warranty', label: 'Warranty Policy' },
                          { key: 'rating', label: 'Star Rating & Reviews' },
                          { key: 'featured', label: 'VIP Showcase Spotlight' },
                          { key: 'tags', label: 'Tags & Badges' },
                          { key: 'specs', label: 'Technical Specifications' },
                        ].map((field) => {
                          const omitted = isOmitted(field.key);
                          return (
                            <button
                              key={field.key}
                              type="button"
                              onClick={() => toggleOmitField(field.key)}
                              className={`py-1 px-2.5 rounded-lg font-bold text-[11px] transition-all flex items-center gap-1.5 cursor-pointer border ${
                                omitted
                                  ? 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                              }`}
                            >
                              {omitted ? (
                                <>
                                  <EyeOff className="w-3 h-3 text-rose-500" />
                                  <span className="line-through">{field.label} (Omitted)</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>{field.label} (Included)</span>
                                </>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* CARD 1: CORE ESSENTIALS */}
                    <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-[#0284C7]" />
                          1. Core Product Identity & Category
                        </span>
                        {!isOmitted('featured') && (
                          <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                            <input
                              type="checkbox"
                              checked={formFeatured}
                              onChange={(e) => setFormFeatured(e.target.checked)}
                              className="w-4 h-4 text-[#0284C7] rounded"
                            />
                            <span>Feature on Homepage Spotlight</span>
                          </label>
                        )}
                      </div>

                      {/* Title (Required) */}
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Product Title *</label>
                        <input
                          type="text"
                          required
                          value={formTitle}
                          onChange={(e) => setFormTitle(e.target.value)}
                          placeholder="e.g. TOYOTA LAND CRUISER 2025 MODEL VXR V6 TWIN TURBO"
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Category */}
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Department Category *</label>
                          <select
                            value={isCustomCategory ? 'Custom' : formCategory}
                            onChange={(e) => {
                              if (e.target.value === 'Custom') {
                                setIsCustomCategory(true);
                              } else {
                                setIsCustomCategory(false);
                                setFormCategory(e.target.value);
                              }
                            }}
                            className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-medium"
                          >
                            {CATEGORIES.filter(c => c.name !== 'All Departments').map(c => (
                              <option key={c.name} value={c.name}>{c.name}</option>
                            ))}
                            <option value="Custom">+ Custom Category...</option>
                          </select>
                          {isCustomCategory && (
                            <input
                              type="text"
                              required
                              placeholder="Enter custom category name"
                              value={formCustomCategory}
                              onChange={(e) => setFormCustomCategory(e.target.value)}
                              className="mt-1.5 w-full p-2 bg-white border border-sky-300 rounded-lg text-xs"
                            />
                          )}
                        </div>

                        {/* Condition (Omittable) */}
                        <div>
                          {isOmitted('condition') ? (
                            <div className="p-2 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-between">
                              <span className="text-slate-400 italic">Condition omitted</span>
                              <button type="button" onClick={() => toggleOmitField('condition')} className="text-sky-600 font-bold hover:underline">
                                + Include
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700">Item Condition</label>
                                <button type="button" onClick={() => toggleOmitField('condition')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                  Omit
                                </button>
                              </div>
                              <select
                                value={formCondition}
                                onChange={(e) => setFormCondition(e.target.value)}
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                              >
                                <option value="Brand New">Brand New</option>
                                <option value="Foreign Used (Tokunbo)">Foreign Used (Tokunbo)</option>
                                <option value="Registered">Registered (Nigeria Used)</option>
                                <option value="Refurbished">Refurbished</option>
                              </select>
                            </div>
                          )}
                        </div>

                        {/* SKU (Omittable) */}
                        <div>
                          {isOmitted('sku') ? (
                            <div className="p-2 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-between">
                              <span className="text-slate-400 italic">SKU Code omitted</span>
                              <button type="button" onClick={() => toggleOmitField('sku')} className="text-sky-600 font-bold hover:underline">
                                + Include
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700">SKU / Item Code</label>
                                <div className="flex items-center gap-2">
                                  <button type="button" onClick={handleGenerateSku} className="text-[10px] text-sky-600 font-bold hover:underline">
                                    Generate
                                  </button>
                                  <button type="button" onClick={() => toggleOmitField('sku')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                    Omit
                                  </button>
                                </div>
                              </div>
                              <input
                                type="text"
                                value={formSku}
                                onChange={(e) => setFormSku(e.target.value)}
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Stock Quantity (Omittable) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          {isOmitted('stock') ? (
                            <div className="p-2 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-between">
                              <span className="text-slate-400 italic">Stock tracking omitted</span>
                              <button type="button" onClick={() => toggleOmitField('stock')} className="text-sky-600 font-bold hover:underline">
                                + Include
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700">Stock Units</label>
                                <button type="button" onClick={() => toggleOmitField('stock')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                  Omit
                                </button>
                              </div>
                              <input
                                type="number"
                                min={0}
                                step="any"
                                value={formStock}
                                onChange={(e) => setFormStock(e.target.value === '' ? 0 : Number(e.target.value))}
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                              />
                            </div>
                          )}
                        </div>

                        {/* Star Rating (Omittable) */}
                        <div>
                          {isOmitted('rating') ? (
                            <div className="p-2 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-between">
                              <span className="text-slate-400 italic">Rating omitted</span>
                              <button type="button" onClick={() => toggleOmitField('rating')} className="text-sky-600 font-bold hover:underline">
                                + Include
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700">Star Rating</label>
                                <button type="button" onClick={() => toggleOmitField('rating')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                  Omit
                                </button>
                              </div>
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min={1}
                                  max={5}
                                  step="any"
                                  value={formRating}
                                  onChange={(e) => setFormRating(e.target.value === '' ? 5 : Number(e.target.value))}
                                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                                />
                                <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Review Count (Omittable) */}
                        <div>
                          {isOmitted('rating') ? null : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700">Verified Reviews Count</label>
                              </div>
                              <input
                                type="number"
                                min={0}
                                step="any"
                                value={formReviewCount}
                                onChange={(e) => setFormReviewCount(e.target.value === '' ? 0 : Number(e.target.value))}
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Description (Omittable) */}
                      <div>
                        {isOmitted('description') ? (
                          <div className="p-2.5 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-between">
                            <span className="text-slate-400 italic">Description omitted from this product</span>
                            <button type="button" onClick={() => toggleOmitField('description')} className="text-sky-600 font-bold hover:underline">
                              + Include Description
                            </button>
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label className="font-semibold text-slate-700">Overview & Description</label>
                              <button type="button" onClick={() => toggleOmitField('description')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                Omit
                              </button>
                            </div>
                            <textarea
                              rows={3}
                              value={formDescription}
                              onChange={(e) => setFormDescription(e.target.value)}
                              placeholder="Enter full item description..."
                              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs leading-relaxed"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* CARD 2: PRICING & OMISSIONS */}
                    <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-4">
                      <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5 pb-2 border-b border-slate-200">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                        2. Pricing, Strike-Through &amp; Docs Badge (Edit &amp; Omit)
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Base Price (Required) */}
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Selling Price (₦ Naira) *</label>
                          <input
                            type="number"
                            required
                            min={0}
                            step="any"
                            value={formPrice}
                            onChange={(e) => setFormPrice(e.target.value === '' ? 0 : Number(e.target.value))}
                            className="w-full p-2.5 bg-white border border-slate-300 rounded-lg font-mono font-black text-slate-900 text-sm"
                          />
                          <p className="text-[10px] text-slate-500 mt-1 font-semibold">
                            Formatted: {formatCurrency(formPrice)}
                          </p>
                        </div>

                        {/* Original Price / Strikethrough (Omittable) */}
                        <div>
                          {isOmitted('originalPrice') ? (
                            <div className="p-2.5 bg-slate-100 rounded-lg border border-dashed border-slate-300 h-full flex flex-col justify-center items-center text-center">
                              <span className="text-slate-400 italic mb-1">Strike-through price omitted</span>
                              <button type="button" onClick={() => toggleOmitField('originalPrice')} className="text-sky-600 font-bold hover:underline">
                                + Include Strike-Through
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700">Strike-through Original Price</label>
                                <button type="button" onClick={() => toggleOmitField('originalPrice')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                  Omit
                                </button>
                              </div>
                              <input
                                type="number"
                                min={0}
                                step="any"
                                value={formOriginalPrice}
                                onChange={(e) => setFormOriginalPrice(e.target.value === '' ? 0 : Number(e.target.value))}
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                              />
                              <p className="text-[10px] text-slate-500 mt-1">Shows discount slash price on card</p>
                            </div>
                          )}
                        </div>

                        {/* Handling / Docs Badge (Omittable) */}
                        <div>
                          {isOmitted('settlementFee') ? (
                            <div className="p-2.5 bg-slate-100 rounded-lg border border-dashed border-slate-300 h-full flex flex-col justify-center items-center text-center">
                              <span className="text-slate-400 italic mb-1">Badge omitted</span>
                              <button type="button" onClick={() => toggleOmitField('settlementFee')} className="text-sky-600 font-bold hover:underline">
                                + Include Docs Badge
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700">Handling / Docs Note (Optional)</label>
                                <button type="button" onClick={() => toggleOmitField('settlementFee')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                  Omit
                                </button>
                              </div>
                              <input
                                type="text"
                                value={formSettlement}
                                onChange={(e) => setFormSettlement(e.target.value)}
                                placeholder="e.g. Customs Papers Ready"
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                              />
                              <p className="text-[10px] text-slate-500 mt-1">Optional badge for direct Unitworld Sarl listings</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* CARD 3: BRAND, DIRECT STORE ORIGIN & LOCATION */}
                    <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-4">
                      <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5 pb-2 border-b border-slate-200">
                        <Building className="w-3.5 h-3.5 text-amber-600" />
                        3. Direct Store Origin, Brand & Location (Edit & Omit)
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Seller (Omittable) */}
                        <div>
                          {isOmitted('seller') ? (
                            <div className="p-2.5 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-between">
                              <span className="text-slate-400 italic">Direct seller omitted</span>
                              <button type="button" onClick={() => toggleOmitField('seller')} className="text-sky-600 font-bold hover:underline">
                                + Include
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700">Sold By (Direct Store)</label>
                                <button type="button" onClick={() => toggleOmitField('seller')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                  Omit
                                </button>
                              </div>
                              <input
                                type="text"
                                value={formSeller}
                                onChange={(e) => setFormSeller(e.target.value)}
                                placeholder="Unitworld Sarl"
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                              />
                            </div>
                          )}
                        </div>

                        {/* Location (Omittable) */}
                        <div>
                          {isOmitted('location') ? (
                            <div className="p-2.5 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-between">
                              <span className="text-slate-400 italic">Location omitted</span>
                              <button type="button" onClick={() => toggleOmitField('location')} className="text-sky-600 font-bold hover:underline">
                                + Include
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700 flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                  Inspection Hub / Location
                                </label>
                                <button type="button" onClick={() => toggleOmitField('location')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                  Omit
                                </button>
                              </div>
                              <input
                                type="text"
                                value={formLocation}
                                onChange={(e) => setFormLocation(e.target.value)}
                                placeholder="e.g. Victoria Island, Lagos"
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                              />
                            </div>
                          )}
                        </div>

                        {/* Brand (Omittable) */}
                        <div>
                          {isOmitted('brand') ? (
                            <div className="p-2.5 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-between">
                              <span className="text-slate-400 italic">Brand omitted</span>
                              <button type="button" onClick={() => toggleOmitField('brand')} className="text-sky-600 font-bold hover:underline">
                                + Include
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="font-semibold text-slate-700 flex items-center gap-1">
                                  <Award className="w-3.5 h-3.5 text-sky-600" />
                                  Brand / Manufacturer
                                </label>
                                <button type="button" onClick={() => toggleOmitField('brand')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                                  Omit
                                </button>
                              </div>
                              <input
                                type="text"
                                value={formBrand}
                                onChange={(e) => setFormBrand(e.target.value)}
                                placeholder="e.g. Toyota, Apple, Unitworld Luxury"
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Warranty Policy (Omittable) */}
                      {!isOmitted('warranty') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="font-semibold text-slate-700">Warranty & Protection Note</label>
                            <button type="button" onClick={() => toggleOmitField('warranty')} className="text-rose-600 hover:text-rose-800 text-[10px] font-bold">
                              Omit
                            </button>
                          </div>
                          <input
                            type="text"
                            value={formWarranty}
                            onChange={(e) => setFormWarranty(e.target.value)}
                            placeholder="e.g. 6 Months Warranty or 100% Inspection Verified"
                            className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                          />
                        </div>
                      )}
                    </div>

                    {/* CARD 4: PRODUCT PHOTO GALLERY (ADD, REORDER, OMIT) */}
                    <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <div>
                          <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                            <ImageIcon className="w-3.5 h-3.5 text-[#0284C7]" />
                            4. Product Photo Gallery ({formImages.length} Photos)
                          </span>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            Photos are displayed in this exact order. Photo #1 is the Primary Cover display.
                          </p>
                        </div>
                        {formImages.length > 0 && (
                          <span className="text-[11px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded">
                            {formImages.length} In Gallery
                          </span>
                        )}
                      </div>

                      {/* Active Gallery Grid */}
                      {formImages.length === 0 ? (
                        <div className="p-5 bg-white border border-dashed border-slate-300 rounded-xl text-center text-slate-400">
                          No photos in gallery. Add a photo URL or click quick presets below.
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                          {formImages.map((imgUrl, idx) => (
                            <div key={idx} className="relative group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between">
                              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                                <img
                                  src={imgUrl}
                                  alt={`Gallery photo ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = '/assets/images/hero_marketplace_banner.jpg';
                                  }}
                                />
                                {idx === 0 ? (
                                  <span className="absolute top-1.5 left-1.5 bg-[#0284C7] text-white font-bold text-[9px] px-1.5 py-0.5 rounded shadow-sm">
                                    Cover Photo
                                  </span>
                                ) : (
                                  <span className="absolute top-1.5 left-1.5 bg-black/70 text-white font-bold text-[9px] px-1.5 py-0.5 rounded">
                                    #{idx + 1}
                                  </span>
                                )}
                              </div>

                              <div className="p-1.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px]">
                                <div className="flex items-center gap-1">
                                  {idx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => handleMoveImage(idx, 'left')}
                                      className="p-1 hover:bg-slate-200 rounded text-slate-700 cursor-pointer"
                                      title="Move Left"
                                    >
                                      <ArrowLeft className="w-3 h-3" />
                                    </button>
                                  )}
                                  {idx < formImages.length - 1 && (
                                    <button
                                      type="button"
                                      onClick={() => handleMoveImage(idx, 'right')}
                                      className="p-1 hover:bg-slate-200 rounded text-slate-700 cursor-pointer"
                                      title="Move Right"
                                    >
                                      <ArrowRight className="w-3 h-3" />
                                    </button>
                                  )}
                                  {idx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => handleSetPrimaryImage(idx)}
                                      className="text-sky-600 hover:underline font-bold px-1"
                                      title="Set as Cover"
                                    >
                                      Make 1st
                                    </button>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleRemoveImage(idx)}
                                  className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                                  title="Remove from Gallery"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Attached Videos */}
                      {formVideos.length > 0 && (
                        <div className="space-y-2 pt-2">
                          <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                            <Film className="w-3.5 h-3.5 text-rose-600" />
                            Attached Product Videos ({formVideos.length})
                          </span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {formVideos.map((vidUrl, idx) => (
                              <div key={idx} className="bg-slate-900 border border-slate-300 rounded-xl overflow-hidden flex flex-col">
                                <div className="aspect-[4/3] bg-black">
                                  <MediaViewer url={vidUrl} isVideo={true} className="w-full h-full object-contain" />
                                </div>
                                <div className="p-1.5 bg-slate-50 flex items-center justify-between text-[10px]">
                                  <span className="font-bold text-slate-700">Video #{idx + 1}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveVideo(idx)}
                                    className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                                    title="Remove video"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Add Image URL & File Upload Row */}
                      <div className="pt-2 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={newImageUrl}
                          onChange={(e) => setNewImageUrl(e.target.value)}
                          placeholder="Paste image URL (https://...) or local asset path..."
                          className="flex-1 p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddImage(newImageUrl)}
                          disabled={!newImageUrl.trim()}
                          className="py-2 px-3.5 bg-[#0284C7] hover:bg-[#0369a1] disabled:bg-slate-300 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add URL</span>
                        </button>

                        <label className="py-2 px-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs">
                          <Upload className="w-3.5 h-3.5 text-sky-400" />
                          <span>{isUploadingFormMedia ? 'Uploading Media...' : 'Photos / Video (2MB Max)'}</span>
                          <input
                            type="file"
                            accept="image/*,video/*"
                            multiple
                            disabled={isUploadingFormMedia}
                            className="hidden"
                            onChange={handleImageFileUpload}
                          />
                        </label>
                      </div>

                      {/* Presets */}
                      <div className="pt-2">
                        <p className="text-[11px] font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                          Quick-Add Verified Sample Assets to Gallery:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {PRESET_IMAGE_ASSETS.map((asset) => (
                            <button
                              key={asset.label}
                              type="button"
                              onClick={() => handleAddImage(asset.url)}
                              className="py-1 px-2 bg-white hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded text-[10px] font-medium text-slate-700 transition-colors cursor-pointer"
                            >
                              + {asset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* CARD 5: TAGS & SEARCH KEYWORDS (EDIT & OMIT) */}
                    <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-purple-600" />
                          5. Tags & Search Badges (Edit & Omit)
                        </span>
                        {isOmitted('tags') ? (
                          <button type="button" onClick={() => toggleOmitField('tags')} className="text-sky-600 font-bold hover:underline">
                            + Include Tags
                          </button>
                        ) : (
                          <button type="button" onClick={() => toggleOmitField('tags')} className="text-rose-600 font-bold hover:underline text-[11px]">
                            Omit All Tags
                          </button>
                        )}
                      </div>

                      {!isOmitted('tags') && (
                        <>
                          <div className="flex flex-wrap gap-1.5">
                            {formTags.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-1 py-1 px-2.5 bg-purple-50 text-purple-800 border border-purple-200 rounded-full text-xs font-semibold"
                              >
                                <span>#{tag}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveTag(tag)}
                                  className="text-purple-600 hover:text-rose-600 p-0.5 rounded-full cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>

                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newTagInput}
                              onChange={(e) => setNewTagInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddTag();
                                }
                              }}
                              placeholder="Type tag (e.g. Tokunbo, Moscow AC, VXR, 2-Piece)..."
                              className="flex-1 p-2 bg-white border border-slate-300 rounded-lg text-xs"
                            />
                            <button
                              type="button"
                              onClick={handleAddTag}
                              disabled={!newTagInput.trim()}
                              className="py-2 px-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Tag</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {/* CARD 6: DETAILED SPECIFICATIONS (ROW BY ROW EDIT & OMIT) */}
                    <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <div>
                          <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                            <ListPlus className="w-3.5 h-3.5 text-[#0284C7]" />
                            6. Technical Specifications Table ({formSpecs.length} Rows)
                          </span>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            Add, edit or omit individual spec rows (e.g. Model Year, Engine, Transmission, Fabric, Origin).
                          </p>
                        </div>

                        {isOmitted('specs') ? (
                          <button type="button" onClick={() => toggleOmitField('specs')} className="text-sky-600 font-bold hover:underline">
                            + Include Specs
                          </button>
                        ) : (
                          <button type="button" onClick={() => toggleOmitField('specs')} className="text-rose-600 font-bold hover:underline text-[11px]">
                            Omit All Specs
                          </button>
                        )}
                      </div>

                      {!isOmitted('specs') && (
                        <div className="space-y-2">
                          {formSpecs.map((s) => (
                            <div key={s.id} className="flex gap-2 items-center bg-white p-2 rounded-lg border border-slate-200">
                              <input
                                type="text"
                                value={s.key}
                                onChange={(e) => handleUpdateSpec(s.id, 'key', e.target.value)}
                                placeholder="Attribute Key (e.g. Model Year)"
                                className="w-1/3 p-1.5 border border-slate-300 rounded text-xs font-semibold"
                              />
                              <input
                                type="text"
                                value={s.value}
                                onChange={(e) => handleUpdateSpec(s.id, 'value', e.target.value)}
                                placeholder="Value (e.g. 2025 VXR V6 Twin Turbo)"
                                className="flex-1 p-1.5 border border-slate-300 rounded text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => handleRemoveSpec(s.id)}
                                className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                                title="Omit this row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}

                          <button
                            type="button"
                            onClick={() => handleAddSpec()}
                            className="py-1.5 px-3 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Specification Row</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {productFormError && (
                      <div className="p-3.5 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl flex items-start gap-2.5 text-xs font-semibold">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span>{productFormError}</span>
                      </div>
                    )}

                    {/* SUBMIT BUTTONS */}
                    <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                      <button
                        type="button"
                        disabled={isSavingProduct}
                        onClick={() => {
                          setEditingProduct(null);
                          setIsCreatingProduct(false);
                          setProductFormError(null);
                        }}
                        className="py-2.5 px-4 text-slate-600 hover:text-slate-900 font-bold cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={isSavingProduct || isUploadingFormMedia}
                        className="py-3 px-6 bg-[#0284C7] hover:bg-[#0369a1] disabled:bg-slate-400 text-white rounded-xl font-bold flex items-center gap-2 shadow-sm text-sm cursor-pointer transition-colors"
                      >
                        {isSavingProduct ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4" />
                        )}
                        <span>
                          {isSavingProduct
                            ? (editingProduct ? 'Saving Changes...' : 'Creating Product...')
                            : (editingProduct ? 'Save Product Changes' : 'Create & Publish Product')}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* PRODUCT LIST OVERVIEW */
                <div className="space-y-4">
                  {/* Toolbar */}
                  <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <div className="relative flex-1 sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search catalog by title, SKU..."
                          value={productSearch}
                          onChange={(e) => setProductSearch(e.target.value)}
                          className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none"
                        />
                      </div>

                      <select
                        value={selectedCategoryFilter}
                        onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                        className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
                      >
                        <option value="All">All Categories</option>
                        {CATEGORIES.filter(c => c.name !== 'All Departments').map(c => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                      <button
                        onClick={() => {
                          setActiveTab('bot');
                        }}
                        className="py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        title="Upload image(s) + description and let the bot convert it to a full product"
                      >
                        <Bot className="w-3.5 h-3.5 text-sky-400" />
                        <span>AI Product Bot</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveTab('media');
                        }}
                        className="py-2 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-lg text-xs transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        title="Upload photos and videos as administrator"
                      >
                        <Upload className="w-3.5 h-3.5 text-slate-950" />
                        <span>Upload Media (Admin)</span>
                      </button>

                      <button
                        onClick={handleSyncCatalog}
                        disabled={isSyncing}
                        className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        title="Sync Verified Catalog & Real Photos to Firestore"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                        <span>{isSyncing ? 'Syncing...' : 'Sync Catalog to Firebase'}</span>
                      </button>

                      <button
                        onClick={handleStartCreate}
                        className="py-2 px-3.5 bg-[#0284C7] hover:bg-[#0369a1] text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Product (Admin)</span>
                      </button>
                    </div>
                  </div>

                  {/* Catalog Table */}
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3">Product</th>
                            <th className="p-3">Category</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Stock</th>
                            <th className="p-3">Gallery</th>
                            <th className="p-3">Omitted Fields</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredProducts.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-3">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={p.images?.[0] || '/assets/images/hero_marketplace_banner.jpg'}
                                    alt={p.title}
                                    className="w-10 h-10 object-cover rounded-lg border border-slate-200 shrink-0"
                                  />
                                  <div>
                                    <p className="font-bold text-slate-900 line-clamp-1 max-w-xs">{p.title}</p>
                                    <span className="text-[10px] font-mono text-slate-400">{p.sku || 'No SKU'}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3">
                                <span className="font-semibold text-sky-800 bg-sky-50 px-2 py-0.5 rounded text-[11px]">
                                  {p.category}
                                </span>
                              </td>
                              <td className="p-3 font-mono font-bold text-slate-900">
                                {formatCurrency(p.price)}
                              </td>
                              <td className="p-3">
                                {p.stock !== undefined ? (
                                  <span className={`font-mono font-bold ${p.stock <= 2 ? 'text-rose-600' : 'text-emerald-700'}`}>
                                    {p.stock} units
                                  </span>
                                ) : (
                                  <span className="text-slate-400 italic">Uncounted</span>
                                )}
                              </td>
                              <td className="p-3">
                                <span className="bg-slate-100 text-slate-700 font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                                  <ImageIcon className="w-3 h-3 text-sky-600" />
                                  {p.images?.length || 1} photos
                                </span>
                              </td>
                              <td className="p-3">
                                {p.omittedFields && p.omittedFields.length > 0 ? (
                                  <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.5 rounded font-mono">
                                    {p.omittedFields.length} omitted
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-slate-400">All included</span>
                                )}
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleStartEdit(p)}
                                    className="p-1.5 hover:bg-sky-50 text-sky-700 rounded-md transition-colors cursor-pointer"
                                    title="Edit Product and Omit Fields"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  {confirmDeleteId === p.id ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        onClick={async () => {
                                          try {
                                            await onDeleteProduct(p.id);
                                            setConfirmDeleteId(null);
                                            setSyncSuccessMsg(`Product "${p.title}" deleted.`);
                                            setTimeout(() => setSyncSuccessMsg(''), 4000);
                                          } catch (err: any) {
                                            setConfirmDeleteId(null);
                                            setProductFormError(err?.message || 'Failed to delete product.');
                                          }
                                        }}
                                        className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold rounded transition-colors cursor-pointer"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded transition-colors cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => setConfirmDeleteId(p.id)}
                                      className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-md transition-colors cursor-pointer"
                                      title="Delete product"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SECTION TO ADD AS ADMIN (Staff & Admin Roles Management) */}
          {activeTab === 'admins' && (
            <div className="space-y-6">
              {/* Header card */}
              <div className="p-5 bg-gradient-to-r from-slate-900 to-sky-950 text-white rounded-2xl shadow-md border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-6 h-6 text-emerald-400" />
                    <h3 className="text-base font-black uppercase tracking-tight">
                      Unitworld Administrator & Staff Access
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 max-w-xl">
                    Add new administrators, assign catalog & logistics roles, or grant instant admin privileges to your current session.
                  </p>
                </div>

                {onMakeCurrentUserAdmin && (
                  <button
                    onClick={() => {
                      onMakeCurrentUserAdmin();
                      setSyncSuccessMsg('Your current user account has been granted Super Administrator privileges!');
                      setTimeout(() => setSyncSuccessMsg(''), 5000);
                    }}
                    className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-md transition-transform hover:scale-102 cursor-pointer shrink-0"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Grant Admin to My Current Session</span>
                  </button>
                )}
              </div>

              {/* Form: Add New Admin */}
              <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-[#0284C7]" />
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                      Add New Administrator
                    </h4>
                  </div>
                  <span className="text-xs text-slate-500">
                    Saves directly to Firebase Firestore administrators collection
                  </span>
                </div>

                <form onSubmit={handleAddNewAdmin} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Administrator Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        placeholder="e.g. Chidi Okonjo"
                        className="w-full p-2.5 border border-slate-300 rounded-lg font-medium focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Admin Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="e.g. staff@unit-world-sarl.com"
                        className="w-full p-2.5 border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Role & Permissions *
                      </label>
                      <select
                        value={newAdminRole}
                        onChange={(e) => setNewAdminRole(e.target.value as AdminUser['role'])}
                        className="w-full p-2.5 border border-slate-300 rounded-lg font-bold text-sky-900 bg-white"
                      >
                        <option value="super_admin">Super Administrator (Full System Control)</option>
                        <option value="catalog_manager">Catalog & Product Manager (CRUD & Omit Fields)</option>
                        <option value="order_dispatcher">Logistics & Dispatch Officer (Orders)</option>
                        <option value="inventory_controller">Direct Payments & Inventory Controller</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Department
                      </label>
                      <input
                        type="text"
                        value={newAdminDept}
                        onChange={(e) => setNewAdminDept(e.target.value)}
                        placeholder="e.g. Inventory, Operations"
                        className="w-full p-2.5 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={adminSaving}
                      className="py-2.5 px-5 bg-[#0284C7] hover:bg-[#0369a1] disabled:bg-slate-300 text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{adminSaving ? 'Adding...' : 'Add as Admin'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Active Admins List Table */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="p-4 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Authorized Administrator Accounts ({admins.length})
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    All accounts listed possess active ERP access
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Administrator</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">Department</th>
                        <th className="p-3">Granted Date</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {admins.map((adm) => (
                        <tr key={adm.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-800 font-black flex items-center justify-center text-xs shrink-0">
                                {adm.name.slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">{adm.name}</p>
                                <p className="text-[11px] font-mono text-slate-500">{adm.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="font-bold text-[11px] px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-200">
                              {adm.role.replace('_', ' ').toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3 text-slate-600 font-medium">
                            {adm.department}
                          </td>
                          <td className="p-3 font-mono text-slate-500 text-[11px]">
                            {formatDate(adm.addedAt)}
                          </td>
                          <td className="p-3">
                            <button
                              onClick={() => onToggleAdminStatus(adm.id, !adm.isActive)}
                              className={`py-0.5 px-2 rounded font-bold text-[10px] cursor-pointer ${
                                adm.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {adm.isActive ? 'Active' : 'Suspended'}
                            </button>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={async () => {
                                if (confirm(`Remove administrator privileges for ${adm.name} (${adm.email})?`)) {
                                  await onRemoveAdmin(adm.id);
                                  setSyncSuccessMsg(`Admin ${adm.name} removed.`);
                                  setTimeout(() => setSyncSuccessMsg(''), 4000);
                                }
                              }}
                              className="text-rose-600 hover:text-rose-800 p-1 font-bold cursor-pointer"
                              title="Remove Admin"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS & DISPATCH */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="p-4 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Customer Orders & Real-Time Logistics Tracking ({orders.length})
                  </h3>
                </div>

                <div className="divide-y divide-slate-100">
                  {orders.length === 0 ? (
                    <div className="p-8 text-center text-slate-400">
                      No orders placed yet. Add items to cart and complete checkout to see real-time orders here.
                    </div>
                  ) : (
                    orders.map((ord) => (
                      <div key={ord.id} className="p-4 sm:p-5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                          <div>
                            <span className="font-mono font-bold text-slate-900 text-sm">{ord.orderNumber}</span>
                            <span className="text-slate-400 text-xs ml-2">· {formatDate(ord.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-slate-900 text-sm">
                              {formatCurrency(ord.totalAmount)}
                            </span>
                            <span className={`py-0.5 px-2 rounded text-[11px] font-bold uppercase ${
                              ord.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {ord.paymentStatus}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div>
                            <p className="text-slate-500 font-semibold">Customer:</p>
                            <p className="font-bold text-slate-900">{ord.customerName}</p>
                            <p className="text-slate-500 font-mono text-[11px]">{ord.customerEmail}</p>
                            <p className="text-slate-500 font-mono text-[11px]">{ord.customerPhone}</p>
                          </div>

                          <div>
                            <p className="text-slate-500 font-semibold">Delivery Address:</p>
                            <p className="text-slate-800">{ord.shippingAddress?.street}, {ord.shippingAddress?.city}, {ord.shippingAddress?.state}</p>
                            <p className="text-sky-700 font-semibold mt-0.5">Method: {ord.shippingAddress?.deliveryMethod}</p>
                          </div>

                          <div>
                            <p className="text-slate-500 font-semibold">Dispatch Logistics Status:</p>
                            <select
                              value={ord.orderStatus}
                              onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value as OrderStatus, statusNote)}
                              className="mt-1 w-full p-2 bg-slate-50 border border-slate-300 rounded font-bold text-sky-900"
                            >
                              <option value="pending">Pending Verification</option>
                              <option value="processing">Processing & Warehouse Allocation</option>
                              <option value="shipped">Dispatched to Transit Hub</option>
                              <option value="out_for_delivery">Out for Delivery</option>
                              <option value="delivered">Delivered & Signed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB: USERS & SIGNUPS SECTION */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              {/* Header Banner */}
              <div className="p-5 bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white rounded-2xl shadow-md border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Users className="w-6 h-6 text-sky-400" />
                    <h3 className="text-base font-black uppercase tracking-tight">
                      Customer Accounts & Registered Sign-ups ({users.length})
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                    View and manage all shoppers who registered on Unitworld Sarl. Inspect order histories, delivery addresses, verify credentials, and manage role permissions.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="bg-sky-500/20 text-sky-300 border border-sky-400/30 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-sky-400" />
                    Live Firestore User Sync
                  </span>
                </div>
              </div>

              {/* Metric Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Registered Accounts</span>
                  <p className="text-2xl font-black text-slate-900 mt-1">{users.length}</p>
                  <p className="text-[11px] text-sky-600 font-semibold mt-1">Direct Signups & Google Auth</p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Shopper / Customer Accounts</span>
                  <p className="text-2xl font-black text-slate-900 mt-1">
                    {users.filter(u => u.role !== 'admin').length}
                  </p>
                  <p className="text-[11px] text-emerald-600 font-semibold mt-1">Active Buying Customers</p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Staff & Admin Users</span>
                  <p className="text-2xl font-black text-slate-900 mt-1">
                    {users.filter(u => u.role === 'admin').length}
                  </p>
                  <p className="text-[11px] text-purple-600 font-semibold mt-1">With Management Privileges</p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Orders Handled</span>
                  <p className="text-2xl font-black text-slate-900 mt-1">{orders.length}</p>
                  <p className="text-[11px] text-amber-600 font-semibold mt-1">Across all user accounts</p>
                </div>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by name, email, phone, UID..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                  {userSearch && (
                    <button
                      onClick={() => setUserSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
                  <span className="text-xs font-semibold text-slate-500 mr-1 hidden sm:inline">Role:</span>
                  {(['all', 'customer', 'admin'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setUserRoleFilter(r)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize transition-colors cursor-pointer whitespace-nowrap ${
                        userRoleFilter === r
                          ? 'bg-[#0284C7] text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {r === 'all' ? 'All Roles' : `${r}s`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Users Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100/80 text-slate-600 border-b border-slate-200 uppercase font-mono text-[10px]">
                      <tr>
                        <th className="p-3.5">Customer / User</th>
                        <th className="p-3.5">Email & Phone</th>
                        <th className="p-3.5">Role</th>
                        <th className="p-3.5">Date Registered</th>
                        <th className="p-3.5">Orders & Spend</th>
                        <th className="p-3.5">Saved Addresses</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users
                        .filter((u) => {
                          const q = userSearch.toLowerCase();
                          const matchesSearch =
                            !q ||
                            u.displayName?.toLowerCase().includes(q) ||
                            u.email?.toLowerCase().includes(q) ||
                            u.phone?.toLowerCase().includes(q) ||
                            u.uid?.toLowerCase().includes(q);
                          const matchesRole =
                            userRoleFilter === 'all' || u.role === userRoleFilter;
                          return matchesSearch && matchesRole;
                        })
                        .map((u) => {
                          const userOrders = orders.filter(
                            (o) =>
                              o.userId === u.uid ||
                              o.customerEmail.toLowerCase() === u.email.toLowerCase()
                          );
                          const totalSpent = userOrders.reduce(
                            (sum, o) => sum + (o.totalAmount || 0),
                            0
                          );
                          const initials = (u.displayName || u.email || 'UW')
                            .slice(0, 2)
                            .toUpperCase();

                          return (
                            <tr key={u.uid} className="hover:bg-sky-50/40 transition-colors">
                              {/* Name & Avatar */}
                              <td className="p-3.5">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-500 to-sky-700 text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs shrink-0">
                                    {initials}
                                  </div>
                                  <div>
                                    <p className="font-bold text-slate-900 leading-tight">
                                      {u.displayName || u.email.split('@')[0]}
                                    </p>
                                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                                      ID: {u.uid.slice(0, 14)}...
                                    </p>
                                  </div>
                                </div>
                              </td>

                              {/* Email & Phone */}
                              <td className="p-3.5">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                                    <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span>{u.email}</span>
                                  </div>
                                  {u.phone ? (
                                    <div className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                                      <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                                      <span>{u.phone}</span>
                                    </div>
                                  ) : (
                                    <span className="text-[10px] text-slate-400 italic">No phone attached</span>
                                  )}
                                </div>
                              </td>

                              {/* Role */}
                              <td className="p-3.5">
                                {u.role === 'admin' ? (
                                  <span className="bg-purple-100 text-purple-800 font-bold text-[10px] px-2.5 py-1 rounded-full uppercase flex items-center gap-1 w-fit border border-purple-200">
                                    <ShieldCheck className="w-3 h-3 text-purple-600" />
                                    Admin
                                  </span>
                                ) : (
                                  <span className="bg-sky-100 text-sky-800 font-bold text-[10px] px-2.5 py-1 rounded-full uppercase flex items-center gap-1 w-fit border border-sky-200">
                                    <UserCheck className="w-3 h-3 text-sky-600" />
                                    Customer
                                  </span>
                                )}
                              </td>

                              {/* Registered Date */}
                              <td className="p-3.5 text-slate-600">
                                {formatDate(u.createdAt)}
                              </td>

                              {/* Orders & Spend */}
                              <td className="p-3.5">
                                <div>
                                  <span className="font-bold text-slate-900">
                                    {userOrders.length} {userOrders.length === 1 ? 'Order' : 'Orders'}
                                  </span>
                                  {totalSpent > 0 && (
                                    <p className="text-[11px] font-black text-emerald-700">
                                      {formatCurrency(totalSpent)}
                                    </p>
                                  )}
                                </div>
                              </td>

                              {/* Saved Addresses */}
                              <td className="p-3.5">
                                {u.addresses && u.addresses.length > 0 ? (
                                  <div className="text-slate-700">
                                    <span className="font-semibold text-slate-900">
                                      {u.addresses[0].city}, {u.addresses[0].state}
                                    </span>
                                    {u.addresses.length > 1 && (
                                      <span className="text-[10px] text-slate-500 block">
                                        +{u.addresses.length - 1} more address
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-slate-400 italic text-[11px]">No addresses</span>
                                )}
                              </td>

                              {/* Status */}
                              <td className="p-3.5">
                                <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded-full">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                                  {u.status || 'Active'}
                                </span>
                              </td>

                              {/* Action Buttons */}
                              <td className="p-3.5 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => setSelectedUserForModal(u)}
                                    className="py-1.5 px-3 bg-sky-50 hover:bg-sky-100 text-[#0284C7] font-bold rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer"
                                    title="View full account details & order history"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Details</span>
                                  </button>

                                  {onUpdateUser && (
                                    <button
                                      onClick={async () => {
                                        const newRole = u.role === 'admin' ? 'customer' : 'admin';
                                        const confirmMsg = u.role === 'admin' 
                                          ? `Revoke Admin privileges for ${u.displayName || u.email}?`
                                          : `Promote ${u.displayName || u.email} to Administrator?`;
                                        if (confirm(confirmMsg)) {
                                          await onUpdateUser({ ...u, role: newRole });
                                          setUserSuccessMsg(`Role for ${u.displayName || u.email} updated to ${newRole}.`);
                                          setTimeout(() => setUserSuccessMsg(''), 4000);
                                        }
                                      }}
                                      className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
                                      title={u.role === 'admin' ? 'Revert to Customer' : 'Make Admin'}
                                    >
                                      {u.role === 'admin' ? (
                                        <EyeOff className="w-3.5 h-3.5 text-purple-600" />
                                      ) : (
                                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                      )}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>

                {users.length === 0 && (
                  <div className="p-8 text-center text-slate-400">
                    No users registered yet.
                  </div>
                )}
              </div>

              {userSuccessMsg && (
                <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{userSuccessMsg}</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ANALYTICS & GMV */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider">Gross Revenue (GMV)</span>
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
                    {formatCurrency(totalRevenue)}
                  </p>
                  <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    Live Settled GMV
                  </p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
                    <ShoppingCart className="w-4 h-4 text-sky-600" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
                    {totalOrders}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium mt-1">
                    {pendingOrders} awaiting fulfillment
                  </p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider">Catalog SKUs</span>
                    <Package className="w-4 h-4 text-amber-600" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
                    {products.length}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium mt-1">
                    {totalInventoryUnits} physical units
                  </p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider">Low Stock Warnings</span>
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-rose-600 tabular-nums">
                    {lowStockCount} items
                  </p>
                  <p className="text-[11px] text-rose-500 font-medium mt-1">
                    Threshold: 2 units or fewer
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: BRAND LOGO & GATEWAY SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Brand Logo & Corporate Identity Settings */}
              <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                    <Building className="w-4 h-4 text-[#0284C7]" />
                    <span>Brand & Official Logo Settings</span>
                  </h3>
                  <span className="text-[11px] text-slate-500">Live Firebase Synchronization</span>
                </div>

                {/* Logo Preview */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-slate-700 uppercase mb-2">Live Logo Display</p>
                    <UnitworldLogo logoUrl={brandLogoUrl} className="h-12" />
                  </div>
                  <button
                    type="button"
                    onClick={handleSyncCatalog}
                    disabled={isSyncing}
                    className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{isSyncing ? 'Syncing...' : 'Sync Catalog to Firebase'}</span>
                  </button>
                </div>

                <form onSubmit={handleSaveBrand} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Official Logo Image Asset URL *
                    </label>
                    <input
                      type="text"
                      required
                      value={brandLogoUrl}
                      onChange={(e) => setBrandLogoUrl(e.target.value)}
                      placeholder="https://res.cloudinary.com/... or image path"
                      className="w-full p-2.5 border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-sky-500"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Current: <span className="font-mono text-sky-700 break-all">{DEFAULT_BRAND_LOGO}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Brand Name</label>
                      <input
                        type="text"
                        value={brandNameState}
                        onChange={(e) => setBrandNameState(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Tagline</label>
                      <input
                        type="text"
                        value={brandTagline}
                        onChange={(e) => setBrandTagline(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Support Phone</label>
                      <input
                        type="text"
                        value={brandPhone}
                        onChange={(e) => setBrandPhone(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Support Email</label>
                      <input
                        type="email"
                        value={brandEmail}
                        onChange={(e) => setBrandEmail(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">WhatsApp Number</label>
                      <input
                        type="text"
                        value={brandWhatsApp}
                        onChange={(e) => setBrandWhatsApp(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm text-sm"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Brand Identity & Logo to Firebase</span>
                  </button>
                </form>
              </div>

              {/* Paystack Merchant Setup & Corporate Bank Configuration */}
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#0284C7] flex items-center justify-center border border-sky-200">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                        <span>Paystack Merchant Gateway Setup</span>
                        <span className="text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded uppercase">
                          Backend Only
                        </span>
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Configure your official Paystack API credentials, merchant profile, and webhook settings.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-600">Frontend Status:</span>
                    <span className="text-[11px] font-black bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full border border-amber-300">
                      Coming Soon (Hidden from public review)
                    </span>
                  </div>
                </div>

                {/* Compliance & Review Notice Banner */}
                <div className="p-4 bg-sky-50 rounded-xl border border-sky-200 flex items-start gap-3 text-xs text-sky-950">
                  <ShieldCheck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-sky-900">
                      Paystack Onboarding & Compliance Safety Notice
                    </p>
                    <p className="text-[11px] text-sky-800 leading-relaxed">
                      To ensure seamless approval during Paystack's website compliance review, public checkout displays <strong>"Online Card & Instant Payment (Coming Soon)"</strong> so reviewers will not encounter non-live test keys or unapproved checkouts. Once your live account is activated by Paystack, enter your Live API Keys below and toggle Gateway Status to <strong>"Enabled (Live Paystack)"</strong>.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-5 text-xs">
                  {/* Section A: API Keys */}
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-slate-500" />
                      1. Paystack API Credentials
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Paystack Public Key (Live / Test)
                        </label>
                        <input
                          type="text"
                          placeholder="pk_live_... or pk_test_..."
                          value={paystackKey}
                          onChange={(e) => setPaystackKey(e.target.value)}
                          className="w-full p-2.5 border border-slate-300 rounded-lg font-mono text-slate-900 bg-white focus:outline-none focus:border-sky-500"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                          Obtained from Paystack Dashboard → Settings → API Keys & Webhooks.
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block font-semibold text-slate-700">
                            Paystack Secret Key (Optional Server/Webhook)
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowSecretKey(!showSecretKey)}
                            className="text-[10px] text-sky-600 hover:text-sky-800 font-bold cursor-pointer"
                          >
                            {showSecretKey ? 'Hide' : 'Show'}
                          </button>
                        </div>
                        <input
                          type={showSecretKey ? 'text' : 'password'}
                          placeholder="sk_live_... or sk_test_..."
                          value={paystackSecretKey}
                          onChange={(e) => setPaystackSecretKey(e.target.value)}
                          className="w-full p-2.5 border border-slate-300 rounded-lg font-mono text-slate-900 bg-white focus:outline-none focus:border-sky-500"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                          Never shared on client-side; securely stored in Firestore settings.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Gateway Activation State
                        </label>
                        <select
                          value={paystackActive ? 'enabled' : 'disabled'}
                          onChange={(e) => setPaystackActive(e.target.value === 'enabled')}
                          className="w-full p-2.5 border border-slate-300 rounded-lg font-bold bg-white"
                        >
                          <option value="disabled">Disabled (Safe Mode for Review — "Coming Soon" on frontend)</option>
                          <option value="enabled">Enabled (Live Paystack Gateway)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Webhook Notification URL
                        </label>
                        <input
                          type="text"
                          value={webhookUrl}
                          onChange={(e) => setWebhookUrl(e.target.value)}
                          className="w-full p-2.5 border border-slate-300 rounded-lg font-mono text-slate-900 bg-white"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                          Paste this URL into your Paystack Dashboard Webhook settings.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Section B: Merchant Business Profile */}
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-500" />
                      2. Registered Business Identity
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Merchant / Corporate Business Name
                        </label>
                        <input
                          type="text"
                          value={merchantBusinessName}
                          onChange={(e) => setMerchantBusinessName(e.target.value)}
                          className="w-full p-2.5 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Official Direct Payment Notification Email
                        </label>
                        <input
                          type="email"
                          value={merchantEmail}
                          onChange={(e) => setMerchantEmail(e.target.value)}
                          className="w-full p-2.5 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section C: Unitworld Sarl Direct Corporate Bank Details */}
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                      3. Unitworld Sarl Direct Corporate Bank Account
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Bank Name</label>
                        <input
                          type="text"
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Account Name</label>
                        <input
                          type="text"
                          value={accountName}
                          onChange={(e) => setAccountName(e.target.value)}
                          className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Account Number</label>
                        <input
                          type="text"
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value)}
                          className="w-full p-2 border border-slate-300 rounded-lg font-mono font-bold bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#0284C7] hover:bg-[#0369a1] text-white rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm text-sm"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Paystack Setup & Direct Bank Settings to Firebase</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB: SERVICE BOOKINGS (Carpentry, Plumbing, Electrical, Auto, Cleaning) */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-[#0284C7]" />
                    Customer Service Bookings & Dispatch
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Incoming Carpentry, Plumbing, Electrical, Auto Mechanic, Painting & Cleaning requests submitted from homepage and Services page.
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-700 tabular-nums">
                  Total Requests: {serviceBookings.length}
                </span>
              </div>

              {serviceBookings.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
                  <Wrench className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-800">No service bookings yet</p>
                  <p className="text-xs text-slate-500">
                    When customers submit a location and work request from the storefront or Services page, it appears here live.
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/80 text-slate-600 border-b border-slate-200 uppercase font-mono text-[10px]">
                        <tr>
                          <th className="p-3.5">Booking Ref</th>
                          <th className="p-3.5">Trade & Task</th>
                          <th className="p-3.5">Location</th>
                          <th className="p-3.5">Request Details</th>
                          <th className="p-3.5">Contact & Timing</th>
                          <th className="p-3.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {serviceBookings.map((bk) => (
                          <tr key={bk.id} className="hover:bg-sky-50/40 align-top">
                            <td className="p-3.5 whitespace-nowrap">
                              <p className="font-mono font-bold text-slate-900">{bk.bookingCode}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5">{formatDate(bk.createdAt)}</p>
                            </td>
                            <td className="p-3.5">
                              <p className="font-bold text-slate-900">{bk.serviceCategory}</p>
                              <p className="text-[11px] text-[#0284C7] font-semibold mt-0.5">{bk.subService}</p>
                            </td>
                            <td className="p-3.5 font-semibold text-slate-800 max-w-xs">
                              {bk.location}
                            </td>
                            <td className="p-3.5 text-slate-600 max-w-sm leading-relaxed">
                              {bk.details}
                            </td>
                            <td className="p-3.5 whitespace-nowrap">
                              <p className="font-semibold text-slate-800 tabular-nums">
                                {bk.customerPhone || 'Call via 07070554285'}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">{bk.urgency || 'Flexible'}</p>
                            </td>
                            <td className="p-3.5">
                              <select
                                value={bk.status}
                                onChange={(e) => {
                                  if (onUpdateServiceBookingStatus) {
                                    onUpdateServiceBookingStatus(bk.id, e.target.value as ServiceBookingStatus);
                                  }
                                }}
                                className="px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-lg bg-slate-50 text-slate-900"
                              >
                                <option value="pending">Pending</option>
                                <option value="assigned">Technician Assigned</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* USER ACCOUNT DETAIL MODAL */}
        {selectedUserForModal && (
          <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
              {/* Modal Header */}
              <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-sky-600 text-white flex items-center justify-center font-black text-sm uppercase">
                    {(selectedUserForModal.displayName || selectedUserForModal.email).slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      {selectedUserForModal.displayName || selectedUserForModal.email.split('@')[0]}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">UID: {selectedUserForModal.uid}</p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedUserForModal(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 overflow-y-auto space-y-6 text-xs">
                {/* Account overview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="font-semibold text-slate-500">Email Address</span>
                    <p className="font-bold text-slate-900 mt-0.5">{selectedUserForModal.email}</p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="font-semibold text-slate-500">Phone Number</span>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {selectedUserForModal.phone || 'Not specified'}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="font-semibold text-slate-500">Role Status</span>
                    <p className="font-bold text-slate-900 mt-0.5 capitalize">
                      {selectedUserForModal.role}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="font-semibold text-slate-500">Joined Date</span>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {formatDate(selectedUserForModal.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Saved Delivery Addresses */}
                <div>
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    Saved Delivery Addresses ({selectedUserForModal.addresses?.length || 0})
                  </h4>
                  {selectedUserForModal.addresses && selectedUserForModal.addresses.length > 0 ? (
                    <div className="space-y-2">
                      {selectedUserForModal.addresses.map((addr) => (
                        <div key={addr.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                          <div className="flex items-center justify-between font-bold text-slate-800">
                            <span>{addr.fullName}</span>
                            <span className="text-slate-500 font-normal">{addr.phone}</span>
                          </div>
                          <p className="text-slate-600 mt-1">
                            {addr.street}, {addr.city}, {addr.state}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-400 italic">
                      No delivery addresses registered yet.
                    </p>
                  )}
                </div>

                {/* Order History */}
                <div>
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                    <ShoppingCart className="w-3.5 h-3.5 text-[#0284C7]" />
                    Order History for this User
                  </h4>
                  {(() => {
                    const userOrders = orders.filter(
                      (o) =>
                        o.userId === selectedUserForModal.uid ||
                        o.customerEmail.toLowerCase() === selectedUserForModal.email.toLowerCase()
                    );

                    if (userOrders.length === 0) {
                      return (
                        <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-400 italic">
                          No orders placed yet by this customer.
                        </p>
                      );
                    }

                    return (
                      <div className="space-y-2.5">
                        {userOrders.map((ord) => (
                          <div key={ord.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-slate-900">{ord.orderNumber}</span>
                              <span className="font-mono font-black text-emerald-700">
                                {formatCurrency(ord.totalAmount)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500">
                              <span>{formatDate(ord.createdAt)}</span>
                              <span className="capitalize font-bold text-sky-700">{ord.orderStatus}</span>
                            </div>
                            <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-200">
                              Items: {ord.items.map(i => `${i.quantity}x ${i.title}`).join(', ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
                <button
                  onClick={() => setSelectedUserForModal(null)}
                  className="py-2 px-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold cursor-pointer"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Batch Media Uploader Modal for Admin */}
        <MediaUploaderModal
          isOpen={isBatchMediaOpen}
          onClose={() => setIsBatchMediaOpen(false)}
          products={products}
          initialProductId={batchMediaInitialProduct}
          onUpdateProduct={async (updated) => {
            await onUpdateProduct(updated.id, updated);
          }}
        />
      </div>
    </div>
  );
};
