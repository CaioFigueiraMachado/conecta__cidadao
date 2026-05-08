// storage.js — Conecta Cidadão
// Todas as funções são async e usam Supabase como backend.

import { supabase } from './supabase';

// ─── USUÁRIOS ────────────────────────────────────────────────

export const findUserByEmail = async (email) => {
  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();
  return data || null;
};

export const registerUser = async (userData) => {
  const existing = await findUserByEmail(userData.email);
  if (existing) throw new Error('E-mail já cadastrado.');

  const { data, error } = await supabase
    .from('users')
    .insert([{ ...userData, pontos: 0, status: 'Ativo' }])
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const updateUser = async (userId, updates) => {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
};

export const deleteUser = async (userId) => {
  const { error } = await supabase.from('users').delete().eq('id', userId);
  if (error) throw new Error(error.message);
};

export const getAllUsers = async () => {
  const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false });
  return data || [];
};

// ─── TRANSAÇÕES DE PONTOS (EXTRATO) ────────────────────────────

export const addPointsTransaction = async (transactionData) => {
  const { data, error } = await supabase
    .from('points_transactions')
    .insert([{
      user_id: transactionData.userId,
      tipo: transactionData.tipo, // 'credito' | 'debito'
      pontos: transactionData.pontos,
      descricao: transactionData.descricao,
      origem: transactionData.origem, // 'relatorio' | 'resgate' | 'ajuste' | 'bonus'
    }])
    .select()
    .single();
  if (error) {
    console.error('Erro ao registrar transação de pontos:', error);
    throw new Error(error.message);
  }
  return data;
};

export const getPointsTransactions = async (userId) => {
  const { data } = await supabase
    .from('points_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return data || [];
};

export const subscribeToPointsTransactions = (userId, callback) => {
  const channel = supabase
    .channel(`points-transactions-${userId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'points_transactions',
      filter: `user_id=eq.${userId}`
    }, callback)
    .subscribe();
  return () => supabase.removeChannel(channel);
};

// ─── FIM DAS TRANSAÇÕES DE PONTOS ───────────────────────────────

// ─── OCORRÊNCIAS (REPORTS) ───────────────────────────────────

export const getAllReports = async () => {
  const { data } = await supabase.from('reports').select('*').order('created_at', { ascending: false });
  return data || [];
};

export const getReportsByUser = async (userId) => {
  const { data } = await supabase
    .from('reports')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return data || [];
};

export const addReport = async (reportData) => {
  // 1. Cria a ocorrência
  const { data, error } = await supabase
    .from('reports')
    .insert([{
      titulo: reportData.titulo,
      categoria: reportData.categoria,
      local: reportData.local,
      descricao: reportData.descricao,
      urgencia: reportData.urgencia || 'Média',
      status: 'Pendente',
      lat: reportData.lat,
      lng: reportData.lng,
      data: new Date().toLocaleDateString('pt-BR'),
      user_id: reportData.userId || null,
    }])
    .select()
    .single();

  if (error) throw new Error(error.message);

  // 2. Busca pontuação dinâmica nas configurações
  if (reportData.userId) {
    try {
      const { data: settings } = await supabase.from('system_settings').select('points_per_report').single();
      const pointsToAward = settings?.points_per_report || 50;

      const { data: user } = await supabase.from('users').select('pontos').eq('id', reportData.userId).single();
      const newPoints = (user?.pontos || 0) + pointsToAward;

      await supabase.from('users').update({ pontos: newPoints }).eq('id', reportData.userId);

      await addPointsTransaction({
        userId: reportData.userId,
        tipo: 'credito',
        pontos: pointsToAward,
        descricao: `Pontos por reportar: ${reportData.titulo}`,
        origem: 'relatorio',
        referenciaId: data.id,
      });

      // Envia notificação de pontos
      await addNotification(
        reportData.userId, 
        'Pontos Recebidos! 🌟', 
        `Você ganhou +${pointsToAward} pontos por reportar este problema.`, 
        'success'
      );
    } catch (e) {
      console.error("Erro ao creditar pontos no reporte:", e);
    }
  }

  return data;
};

export const updateReportStatus = async (reportId, newStatus) => {
  // Fetch current report
  const { data: report } = await supabase
    .from('reports')
    .select('*')
    .eq('id', reportId)
    .single();

  if (!report) return { report: null, pointsAwarded: false };

  const oldStatus = report.status;

  const { data: updated } = await supabase
    .from('reports')
    .update({ status: newStatus })
    .eq('id', reportId)
    .select()
    .single();

  let pointsAwarded = false;

    // Se mudou para Resolvido pela primeira vez, credita pontos dinâmicos
    if (newStatus === 'Resolvido' && oldStatus !== 'Resolvido' && report.user_id) {
      try {
        const { data: settings } = await supabase.from('system_settings').select('points_on_resolve').single();
        const pointsToAward = settings?.points_on_resolve || 100;

        const { data: citizen } = await supabase
          .from('users')
          .select('pontos')
          .eq('id', report.user_id)
          .single();

        if (citizen) {
          const newPoints = (citizen.pontos || 0) + pointsToAward;
          await supabase
            .from('users')
            .update({ pontos: newPoints })
            .eq('id', report.user_id);

          // Registra transação de crédito
          await addPointsTransaction({
            userId: report.user_id,
            tipo: 'credito',
            pontos: pointsToAward,
            descricao: `Pontos por resolver ocorrência: ${report.titulo || 'Ocorrência sem título'}`,
            origem: 'relatorio',
            referenciaId: reportId,
          });

          pointsAwarded = true;
        }
      } catch (e) {
        console.error("Erro ao creditar pontos na resolução:", e);
      }
    }

  return { report: updated, pointsAwarded };
};

export const deleteReport = async (reportId) => {
  await supabase.from('reports').delete().eq('id', reportId);
};

// ─── BENEFÍCIOS ──────────────────────────────────────────────

export const getAllBenefits = async () => {
  const { data } = await supabase.from('benefits').select('*').order('created_at', { ascending: false });
  return data || [];
};

export const getBenefitsByPartner = async (partnerId) => {
  const { data } = await supabase
    .from('benefits')
    .select('*')
    .eq('partner_id', partnerId)
    .order('created_at', { ascending: false });
  return data || [];
};

export const addBenefit = async (benefitData) => {
  const { data, error } = await supabase
    .from('benefits')
    .insert([{
      nome: benefitData.nome,
      categoria: benefitData.categoria,
      pontos: benefitData.pontos,
      empresa: benefitData.empresa,
      code: benefitData.code || '',
      imagem: benefitData.imagem || '',
      descricao: benefitData.descricao || '',
      partner_id: benefitData.partnerId || null,
    }])
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
};

export const deleteBenefit = async (id) => {
  await supabase.from('benefits').delete().eq('id', id);
};

export const redeemBenefit = async (userId, benefit) => {
  // Gera código de 6 caracteres alfanuméricos
  const code = benefit.code || Math.random().toString(36).substring(2, 8).toUpperCase();
  const { data, error } = await supabase
    .from('redeemed')
    .insert([{
      user_id: userId,
      benefit_id: benefit.id,
      nome: benefit.nome,
      empresa: benefit.empresa,
      pontos: benefit.pontos,
      code: code,
      data: new Date().toLocaleDateString('pt-BR'),
    }])
    .select('*')
    .single();
  if (error) {
    console.error('Erro ao resgatar benefício:', error);
    throw new Error(error.message);
  }

  // Deduz pontos do saldo do usuário
  const { data: citizen } = await supabase
    .from('users')
    .select('pontos')
    .eq('id', userId)
    .single();

  if (citizen) {
    const newPoints = Math.max(0, (citizen.pontos || 0) - benefit.pontos);
    await supabase
      .from('users')
      .update({ pontos: newPoints })
      .eq('id', userId);
  }

  // Registra transação de débito
  await addPointsTransaction({
    userId: userId,
    tipo: 'debito',
    pontos: benefit.pontos,
    descricao: `Resgate: ${benefit.nome} - ${benefit.empresa}`,
    origem: 'resgate',
    referenciaId: data.id,
  });

  return data;
};

export const getRedeemedBenefits = async (userId) => {
  const { data } = await supabase
    .from('redeemed')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return data || [];
};

export const getRedeemedByPartner = async (partnerName) => {
  const { data } = await supabase
    .from('redeemed')
    .select('*, users(name, email)')
    .eq('empresa', partnerName)
    .order('created_at', { ascending: false });
  return data || [];
};

// ─── MENSAGENS (CHAT) ─────────────────────────────────────────

export const getMessagesByReport = async (reportId) => {
  const { data } = await supabase
    .from('messages')
    .select('*')
    .eq('report_id', reportId)
    .order('created_at', { ascending: true });
  return data || [];
};

export const addMessage = async (reportId, messageData) => {
  const { data, error } = await supabase
    .from('messages')
    .insert([{
      report_id: reportId,
      sender_id: messageData.senderId || null,
      sender_name: messageData.senderName,
      sender_role: messageData.role,
      content: messageData.text,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }])
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
};

// ─── CONFIGURAÇÕES DO SISTEMA ─────────────────────────────────

export const getSystemConfig = async () => {
  const defaults = {
    platformName: 'Conecta Cidadão',
    supportEmail: 'admin@conectacidadao.com',
    maintenanceMode: false,
    auditLogs: true,
    sessionTimeout: 60,
  };
  const { data } = await supabase.from('config').select('value').eq('key', 'system').single();
  return data ? { ...defaults, ...data.value } : defaults;
};

export const saveSystemConfig = async (newConfig) => {
  const current = await getSystemConfig();
  const merged = { ...current, ...newConfig };
  await supabase.from('config').upsert({ key: 'system', value: merged });
  return merged;
};

// ─── REALTIME SUBSCRIPTIONS (substitui o polling) ─────────────

export const subscribeToReports = (callback) => {
  const channel = supabase
    .channel('reports-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, callback)
    .subscribe();
  return () => supabase.removeChannel(channel);
};

export const subscribeToUser = (userId, callback) => {
  const channel = supabase
    .channel(`user-${userId}`)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'users', filter: `id=eq.${userId}` }, callback)
    .subscribe();
  return () => supabase.removeChannel(channel);
};

export const subscribeToMessages = (reportId, callback) => {
  const channel = supabase
    .channel(`messages-${reportId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `report_id=eq.${reportId}` }, callback)
    .subscribe();
  return () => supabase.removeChannel(channel);
};

// ─── REALTIME PARA BENEFÍCIOS ───────────────────────────────────

export const subscribeToBenefits = (callback) => {
  const channel = supabase
    .channel('benefits-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'benefits' }, callback)
    .subscribe();
  return () => supabase.removeChannel(channel);
};

// ─── SOLICITAÇÕES DE PARCERIA ────────────────────────────────────

export const addPartnerRequest = async (formData) => {
  const insertData = {
    empresa: formData.empresa,
    cnpj: formData.cnpj,
    responsavel: formData.responsavel,
    email: formData.email,
    telefone: formData.telefone,
    segmento: formData.segmento,
    beneficios: formData.beneficios,
    status: 'pendente',
  };

  // Só adiciona o user_id se ele existir, para evitar conflitos com RLS de anonimato
  if (formData.userId) {
    insertData.user_id = formData.userId;
  }

  const { error } = await supabase
    .from('partner_requests')
    .insert([insertData]);

  if (error) {
    console.error('Erro Supabase (RLS):', error);
    if (error.code === '42501') {
      throw new Error('O banco de dados bloqueou o envio. Verifique as políticas de RLS no Supabase para a tabela partner_requests.');
    }
    throw new Error(error.message);
  }
  return { success: true };
};

export const getPartnerRequests = async () => {
  const { data } = await supabase
    .from('partner_requests')
    .select('*')
    .order('created_at', { ascending: false });
  return data || [];
};

export const resolvePartnerRequest = async (requestId, accept) => {
  const { data: list, error: reqError } = await supabase
    .from('partner_requests')
    .update({ status: accept ? 'aprovado' : 'recusado' })
    .eq('id', requestId)
    .select();

  if (reqError) throw new Error(reqError.message);
  
  const req = list && list.length > 0 ? list[0] : null;
  if (!req) throw new Error('Não foi possível atualizar a solicitação. Verifique se você tem permissão de UPDATE no Supabase.');

  // Se aprovado E tem user_id, promove o usuário para 'parceiro'
  if (accept && req?.user_id) {
    const { error: userError } = await supabase
      .from('users')
      .update({ role: 'parceiro' })
      .eq('id', req.user_id);
    if (userError) throw new Error(userError.message);
  }

  return req;
};

export const subscribeToPartnerRequests = (callback) => {
  const channel = supabase
    .channel('partner-requests-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'partner_requests' }, callback)
    .subscribe();
  return () => supabase.removeChannel(channel);
};

// --- SYSTEM SETTINGS ---
export const getSystemSettings = async () => {
  const { data, error } = await supabase.from('system_settings').select('*').single();
  if (error && error.code !== 'PGRST116') throw error;
  return data || { 
    points_per_report: 50, 
    points_on_resolve: 100, 
    global_alert: '', 
    maintenance_mode: false 
  };
};

export const updateSystemSettings = async (settings) => {
  const { error } = await supabase.from('system_settings').upsert({ id: 1, ...settings });
  if (error) throw error;
};

export const subscribeToSettings = (callback) => {
  const channel = supabase
    .channel('system-settings-changes')
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'system_settings' }, (payload) => {
      callback(payload.new);
    })
    .subscribe();
  return () => supabase.removeChannel(channel);
};

// --- CATEGORY MANAGEMENT ---
export const getCategories = async () => {
  const { data } = await supabase.from('categories').select('*').order('name');
  return data || [];
};
// --- NOTIFICATIONS ---
export const getNotifications = async (userId) => {
  const { data } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return data || [];
};

export const markNotificationAsRead = async (id) => {
  await supabase.from('notifications').update({ is_read: true }).eq('id', id);
};

export const addNotification = async (userId, title, message, type = 'info') => {
  await supabase.from('notifications').insert([{ user_id: userId, title, message, type }]);
};

// --- BADGES ---
export const getUserBadges = async (userId) => {
  const { data } = await supabase
    .from('user_badges')
    .select('*, badges(*)')
    .eq('user_id', userId);
  return data || [];
};

// Garante que as medalhas básicas existam no banco
const ensureBasicBadgesExist = async () => {
  try {
    const { data: existing } = await supabase.from('badges').select('id').limit(1);
    if (!existing || existing.length === 0) {
      await supabase.from('badges').insert([
        { name: 'Pioneiro', description: 'Fez seu primeiro reporte na plataforma.', requirement_type: 'reports', requirement_count: 1, icon: 'Award' },
        { name: 'Olhos de Lince', description: 'Fez 5 reportes de problemas na cidade.', requirement_type: 'reports', requirement_count: 5, icon: 'Star' },
        { name: 'Mestre da Resolução', description: 'Teve sua primeira ocorrência resolvida.', requirement_type: 'resolves', requirement_count: 1, icon: 'CheckCircle' }
      ]);
    }
  } catch (e) {
    console.error("Erro ao garantir medalhas básicas:", e);
  }
};

export const checkAndAwardBadges = async (userId) => {
  try {
    if (!userId) return;
    await ensureBasicBadgesExist();

    const [reports, { data: allBadges }, { data: userBadges }] = await Promise.all([
      getReportsByUser(userId),
      supabase.from('badges').select('*'),
      supabase.from('user_badges').select('badge_id').eq('user_id', userId)
    ]);

    const reportsCount = reports?.length || 0;
    const resolvedCount = reports?.filter(r => r.status === 'Resolvido').length || 0;
    const earnedBadgeIds = (userBadges || []).map(ub => ub.badge_id);

    for (const badge of (allBadges || [])) {
      if (earnedBadgeIds.includes(badge.id)) continue;

      let awarded = false;
      if (badge.requirement_type === 'reports' && reportsCount >= badge.requirement_count) awarded = true;
      if (badge.requirement_type === 'resolves' && resolvedCount >= badge.requirement_count) awarded = true;

      if (awarded) {
        const { error: insErr } = await supabase.from('user_badges').insert([{ user_id: userId, badge_id: badge.id }]);
        if (!insErr) {
          await addNotification(userId, 'Nova Conquista! 🏆', `Você ganhou a medalha: ${badge.name}`, 'success');
        }
      }
    }
  } catch (e) {
    console.error("Erro ao checar medalhas:", e);
  }
};

// --- MODERAÇÃO ---
export const updateReportApproval = async (id, approved) => {
  await supabase.from('reports').update({ is_approved: approved }).eq('id', id);
};

export const addCategory = async (name) => {
  const { error } = await supabase.from('categories').insert([{ name }]);
  if (error) throw error;
};

export const deleteCategory = async (id) => {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
};
