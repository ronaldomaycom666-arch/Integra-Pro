import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Save, 
  Bell, 
  DollarSign, 
  Building2,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Image as ImageIcon,
  Instagram,
  Facebook,
  Phone,
  MapPin,
  FileText,
  MessageCircle,
  User,
  Mail
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { AppSettings, UserProfile } from '../types';
import { useAuth } from '../AuthContext';
import { motion } from 'motion/react';

export default function Settings() {
  const { profile, updateProfile } = useAuth();
  const [settings, setSettings] = useState<AppSettings>({
    lowStockThreshold: 5,
    currency: 'BRL',
    companyName: 'Integra Pro',
    companyLogo: '',
    cnpj: '',
    phone: '',
    address: '',
    socialMedia: {
      instagram: '',
      facebook: '',
      whatsapp: ''
    }
  });
  const [userProfile, setUserProfile] = useState<Partial<UserProfile>>({
    displayName: '',
    email: '',
    phone: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showProfileSuccess, setShowProfileSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setUserProfile({
        displayName: profile.displayName || '',
        email: profile.email || '',
        phone: profile.phone || ''
      });
    }
  }, [profile]);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'global');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings(docSnap.data() as AppSettings);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/global');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'global'), settings);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'settings/global');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(userProfile);
      setShowProfileSuccess(true);
      setTimeout(() => setShowProfileSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving profile:", error);
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-[var(--text-main)] animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-[var(--bg-card)] border border-[var(--border-main)] rounded-2xl">
            <SettingsIcon className="w-8 h-8 text-[var(--text-main)]" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-[var(--text-main)]">Configurações</h2>
            <p className="text-[var(--text-muted)]">Gerencie as preferências globais e seu perfil de vendedor.</p>
          </div>
        </div>
      </div>

      {/* User Profile Settings */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        <div className="bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border-main)] shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <User className="w-5 h-5 text-[var(--text-muted)]" />
            <h3 className="text-lg font-bold text-[var(--text-main)]">Meu Perfil (Vendedor)</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Nome Completo</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  value={userProfile.displayName}
                  onChange={(e) => setUserProfile({...userProfile, displayName: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all text-[var(--text-main)]"
                  placeholder="Seu nome"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input 
                  type="email" 
                  value={userProfile.email}
                  disabled
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none cursor-not-allowed text-[var(--text-muted)] opacity-60"
                  placeholder="seu@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Telefone de Contato</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  value={userProfile.phone}
                  onChange={(e) => setUserProfile({...userProfile, phone: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all text-[var(--text-main)]"
                  placeholder="(00) 00000-0000"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4">
            {showProfileSuccess && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 text-[var(--text-muted)] font-bold text-sm"
              >
                <CheckCircle2 className="w-5 h-5" />
                Perfil atualizado!
              </motion.div>
            )}
            <button 
              type="submit"
              disabled={savingProfile}
              className="flex items-center gap-2 px-6 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold rounded-2xl hover:bg-slate-800 dark:hover:bg-white transition-all shadow-lg shadow-slate-100 dark:shadow-none active:scale-95 disabled:opacity-50"
            >
              {savingProfile ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Salvar Perfil
            </button>
          </div>
        </div>
      </form>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Settings */}
        <div className="bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border-main)] shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="w-5 h-5 text-[var(--text-muted)]" />
            <h3 className="text-lg font-bold text-[var(--text-main)]">Informações da Empresa</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Logo da Empresa (URL)</label>
              <div className="flex gap-4">
                <div className="w-20 h-20 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl flex items-center justify-center overflow-hidden shrink-0">
                  {settings.companyLogo ? (
                    <img src={settings.companyLogo} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-[var(--text-muted)]" />
                  )}
                </div>
                <input 
                  type="text" 
                  value={settings.companyLogo}
                  onChange={(e) => setSettings({...settings, companyLogo: e.target.value})}
                  className="flex-1 px-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all text-[var(--text-main)]"
                  placeholder="https://exemplo.com/logo.png"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Nome da Empresa</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  value={settings.companyName}
                  onChange={(e) => setSettings({...settings, companyName: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all text-[var(--text-main)]"
                  placeholder="Ex: Minha Loja"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">CNPJ</label>
              <div className="relative">
                <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  value={settings.cnpj}
                  onChange={(e) => setSettings({...settings, cnpj: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all text-[var(--text-main)]"
                  placeholder="00.000.000/0000-00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Telefone</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  value={settings.phone}
                  onChange={(e) => setSettings({...settings, phone: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all text-[var(--text-main)]"
                  placeholder="(00) 00000-0000"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Moeda</label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <select 
                  value={settings.currency}
                  onChange={(e) => setSettings({...settings, currency: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all appearance-none text-[var(--text-main)]"
                >
                  <option value="BRL">Real (R$)</option>
                  <option value="USD">Dólar ($)</option>
                  <option value="EUR">Euro (€)</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Endereço</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 w-4 h-4 text-[var(--text-muted)]" />
                <textarea 
                  value={settings.address}
                  onChange={(e) => setSettings({...settings, address: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all min-h-[100px] text-[var(--text-main)]"
                  placeholder="Rua, Número, Bairro, Cidade - UF"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Settings */}
        <div className="bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border-main)] shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <MessageCircle className="w-5 h-5 text-[var(--text-muted)]" />
            <h3 className="text-lg font-bold text-[var(--text-main)]">Redes Sociais</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Instagram</label>
              <div className="relative">
                <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  value={settings.socialMedia?.instagram}
                  onChange={(e) => setSettings({
                    ...settings, 
                    socialMedia: { ...settings.socialMedia, instagram: e.target.value }
                  })}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all text-[var(--text-main)]"
                  placeholder="@usuario"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">Facebook</label>
              <div className="relative">
                <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  value={settings.socialMedia?.facebook}
                  onChange={(e) => setSettings({
                    ...settings, 
                    socialMedia: { ...settings.socialMedia, facebook: e.target.value }
                  })}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all text-[var(--text-main)]"
                  placeholder="facebook.com/pagina"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-[var(--text-muted)] mb-2">WhatsApp</label>
              <div className="relative">
                <MessageCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  value={settings.socialMedia?.whatsapp}
                  onChange={(e) => setSettings({
                    ...settings, 
                    socialMedia: { ...settings.socialMedia, whatsapp: e.target.value }
                  })}
                  className="w-full pl-12 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-2xl outline-none focus:border-slate-900 dark:focus:border-white focus:bg-[var(--bg-card)] transition-all text-[var(--text-main)]"
                  placeholder="5511999999999"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Inventory Settings */}
        <div className="bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border-main)] shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <Bell className="w-5 h-5 text-[var(--text-muted)]" />
            <h3 className="text-lg font-bold text-[var(--text-main)]">Notificações de Estoque</h3>
          </div>
          
          <div className="max-w-md">
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-bold text-[var(--text-muted)]">Limite de Estoque Baixo</label>
              <span className="px-3 py-1 bg-[var(--bg-input)] text-[var(--text-main)] rounded-full text-xs font-bold">
                {settings.lowStockThreshold} unidades
              </span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="50" 
              value={settings.lowStockThreshold}
              onChange={(e) => setSettings({...settings, lowStockThreshold: parseInt(e.target.value)})}
              className="w-full h-2 bg-[var(--bg-input)] rounded-lg appearance-none cursor-pointer accent-slate-900 dark:accent-slate-100"
            />
            <div className="flex items-center gap-2 mt-4 p-4 bg-[var(--bg-input)] rounded-2xl border border-[var(--border-main)]">
              <AlertTriangle className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
              <p className="text-xs text-[var(--text-muted)]">
                Você receberá alertas quando o estoque de qualquer produto for igual ou inferior a este valor.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-[var(--text-muted)] font-bold text-sm"
            >
              <CheckCircle2 className="w-5 h-5" />
              Configurações salvas!
            </motion.div>
          )}
          <button 
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-8 py-4 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold rounded-2xl hover:bg-slate-800 dark:hover:bg-white transition-all shadow-lg shadow-slate-100 dark:shadow-none active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Salvar Alterações
          </button>
        </div>
      </form>
    </div>
  );
}
