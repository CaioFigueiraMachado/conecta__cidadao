import 'package:supabase_flutter/supabase_flutter.dart';

class SupabaseService {
  static final SupabaseClient client = Supabase.instance.client;

  // ─── USUÁRIOS ────────────────────────────────────────────────

  static Future<Map<String, dynamic>?> findUserByEmail(String email) async {
    try {
      final response = await client
          .from('users')
          .select('*')
          .eq('email', email)
          .maybeSingle();
      return response;
    } catch (e) {
      print('Erro ao buscar usuário: $e');
      return null;
    }
  }

  static Future<Map<String, dynamic>> registerUser(
      String name, String email, String password) async {
    final existing = await findUserByEmail(email);
    if (existing != null) {
      throw Exception('E-mail já cadastrado.');
    }

    final response = await client
        .from('users')
        .insert({
          'name': name,
          'email': email,
          'password': password,
          'pontos': 0,
          'status': 'Ativo',
          'role': 'cidadao',
          'created_at': DateTime.now().toIso8601String(),
        })
        .select()
        .single();

    return response;
  }

  static Future<Map<String, dynamic>> updateUser(
      int userId, Map<String, dynamic> updates) async {
    final response = await client
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();
    return response;
  }

  static Future<List<dynamic>> getAllUsers() async {
    final response = await client
        .from('users')
        .select('*')
        .order('created_at', ascending: false);
    return response;
  }

  // ─── TRANSAÇÕES DE PONTOS (EXTRATO) ────────────────────────────

  static Future<Map<String, dynamic>> addPointsTransaction({
    required int userId,
    required String tipo, // 'credito' | 'debito'
    required int pontos,
    required String descricao,
    required String origem, // 'relatorio' | 'resgate' | 'ajuste' | 'bonus'
    int? referenciaId,
  }) async {
    final Map<String, dynamic> data = {
      'user_id': userId,
      'tipo': tipo,
      'pontos': pontos,
      'descricao': descricao,
      'origem': origem,
    };
    if (referenciaId != null) {
      data['referencia_id'] = referenciaId;
    }

    final response = await client
        .from('points_transactions')
        .insert(data)
        .select()
        .single();
    return response;
  }

  static Future<List<dynamic>> getPointsTransactions(int userId) async {
    final response = await client
        .from('points_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', ascending: false);
    return response;
  }

  // ─── OCORRÊNCIAS (REPORTS) ───────────────────────────────────

  static Future<List<dynamic>> getAllReports() async {
    final response = await client
        .from('reports')
        .select('*')
        .order('created_at', ascending: false);
    return response;
  }

  static Future<List<dynamic>> getReportsByUser(int userId) async {
    final response = await client
        .from('reports')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', ascending: false);
    return response;
  }

  static Future<Map<String, dynamic>> addReport({
    required String titulo,
    required String categoria,
    required String local,
    required String descricao,
    required String urgencia,
    double? lat,
    double? lng,
    required int userId,
  }) async {
    final response = await client
        .from('reports')
        .insert({
          'titulo': titulo,
          'categoria': categoria,
          'local': local,
          'descricao': descricao,
          'urgencia': urgencia,
          'status': 'Pendente',
          'lat': lat ?? 0.0,
          'lng': lng ?? 0.0,
          'data': DateTime.now().toLocal().toString().split(' ')[0], // yyyy-MM-dd
          'user_id': userId,
          'is_approved': true,
        })
        .select()
        .single();

    // Creditar pontos dinâmicos por reportar
    try {
      final settingsRes = await client.from('system_settings').select('points_per_report').maybeSingle();
      final pointsToAward = settingsRes?['points_per_report'] as int? ?? 50;

      final userRes = await client.from('users').select('pontos').eq('id', userId).single();
      final currentPoints = userRes['pontos'] as int? ?? 0;
      final newPoints = currentPoints + pointsToAward;

      await client.from('users').update({'pontos': newPoints}).eq('id', userId);

      await addPointsTransaction(
        userId: userId,
        tipo: 'credito',
        pontos: pointsToAward,
        descricao: 'Pontos por reportar: $titulo',
        origem: 'relatorio',
        referenciaId: response['id'],
      );

      await addNotification(
        userId: userId,
        title: 'Pontos Recebidos! 🌟',
        message: 'Você ganhou +$pointsToAward pontos por reportar este problema.',
        type: 'success',
      );
    } catch (e) {
      print('Erro ao creditar pontos no reporte: $e');
    }

    return response;
  }

  static Future<Map<String, dynamic>> updateReportStatus(
      int reportId, String newStatus) async {
    // Busca ocorrência atual
    final report = await client
        .from('reports')
        .select('*')
        .eq('id', reportId)
        .single();

    final oldStatus = report['status'];
    final userId = report['user_id'];

    final updated = await client
        .from('reports')
        .update({'status': newStatus})
        .eq('id', reportId)
        .select()
        .single();

    // Se mudou para Resolvido, credita pontos
    if (newStatus == 'Resolvido' && oldStatus != 'Resolvido' && userId != null) {
      try {
        final settingsRes = await client.from('system_settings').select('points_on_resolve').maybeSingle();
        final pointsToAward = settingsRes?['points_on_resolve'] as int? ?? 100;

        final userRes = await client.from('users').select('pontos').eq('id', userId).single();
        final currentPoints = userRes['pontos'] as int? ?? 0;
        final newPoints = currentPoints + pointsToAward;

        await client.from('users').update({'pontos': newPoints}).eq('id', userId);

        await addPointsTransaction(
          userId: userId,
          tipo: 'credito',
          pontos: pointsToAward,
          descricao: 'Pontos por resolução de ocorrência: ${report['titulo']}',
          origem: 'relatorio',
          referenciaId: reportId,
        );

        await addNotification(
          userId: userId,
          title: 'Ocorrência Resolvida! 🎉',
          message: 'Você ganhou +$pointsToAward pontos pela resolução de: ${report['titulo']}',
          type: 'success',
        );
      } catch (e) {
        print('Erro ao creditar pontos na resolução: $e');
      }
    }

    return updated;
  }

  static Future<void> deleteReport(int reportId) async {
    await client.from('reports').delete().eq('id', reportId);
  }

  // ─── BENEFÍCIOS ──────────────────────────────────────────────

  static Future<List<dynamic>> getAllBenefits() async {
    final response = await client
        .from('benefits')
        .select('*')
        .order('created_at', ascending: false);
    return response;
  }

  static Future<List<dynamic>> getBenefitsByPartner(int partnerId) async {
    final response = await client
        .from('benefits')
        .select('*')
        .eq('partner_id', partnerId)
        .order('created_at', ascending: false);
    return response;
  }

  static Future<Map<String, dynamic>> addBenefit({
    required String nome,
    required String categoria,
    required int pontos,
    required String empresa,
    required String code,
    required String imagem,
    required String descricao,
    required int partnerId,
  }) async {
    final response = await client
        .from('benefits')
        .insert({
          'nome': nome,
          'categoria': categoria,
          'pontos': pontos,
          'empresa': empresa,
          'code': code,
          'imagem': imagem,
          'descricao': descricao,
          'partner_id': partnerId,
          'created_at': DateTime.now().toIso8601String(),
        })
        .select()
        .single();
    return response;
  }

  static Future<void> deleteBenefit(int id) async {
    await client.from('benefits').delete().eq('id', id);
  }

  static Future<Map<String, dynamic>> redeemBenefit(
      int userId, Map<String, dynamic> benefit) async {
    final String code = benefit['code'] != null && benefit['code'].toString().isNotEmpty
        ? benefit['code']
        : DateTime.now().millisecondsSinceEpoch.toString().substring(7, 13).toUpperCase();

    final response = await client
        .from('redeemed')
        .insert({
          'user_id': userId,
          'benefit_id': benefit['id'],
          'nome': benefit['nome'],
          'empresa': benefit['empresa'],
          'pontos': benefit['pontos'],
          'code': code,
          'data': DateTime.now().toLocal().toString().split(' ')[0],
          'created_at': DateTime.now().toIso8601String(),
        })
        .select()
        .single();

    // Deduzir pontos do usuário
    final userRes = await client.from('users').select('pontos').eq('id', userId).single();
    final currentPoints = userRes['pontos'] as int? ?? 0;
    final newPoints = (currentPoints - (benefit['pontos'] as int)).clamp(0, 99999999);

    await client.from('users').update({'pontos': newPoints}).eq('id', userId);

    // Registrar transação de débito
    await addPointsTransaction(
      userId: userId,
      tipo: 'debito',
      pontos: benefit['pontos'],
      descricao: 'Resgate: ${benefit['nome']} - ${benefit['empresa']}',
      origem: 'resgate',
      referenciaId: response['id'],
    );

    await addNotification(
      userId: userId,
      title: 'Cupom Resgatado! 🎁',
      message: 'Você resgatou "${benefit['nome']}" por ${benefit['pontos']} pontos. Código: $code',
      type: 'info',
    );

    return response;
  }

  static Future<List<dynamic>> getRedeemedBenefits(int userId) async {
    final response = await client
        .from('redeemed')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', ascending: false);
    return response;
  }

  static Future<List<dynamic>> getRedeemedByPartner(String partnerName) async {
    final response = await client
        .from('redeemed')
        .select('*, users(name, email)')
        .eq('empresa', partnerName)
        .order('created_at', ascending: false);
    return response;
  }

  // ─── MENSAGENS (CHAT) ─────────────────────────────────────────

  static Future<List<dynamic>> getMessagesByReport(int reportId) async {
    final response = await client
        .from('messages')
        .select('*')
        .eq('report_id', reportId)
        .order('created_at', ascending: true);
    return response;
  }

  static Future<Map<String, dynamic>> addMessage({
    required int reportId,
    required int senderId,
    required String senderName,
    required String role,
    required String text,
  }) async {
    final response = await client
        .from('messages')
        .insert({
          'report_id': reportId,
          'sender_id': senderId,
          'sender_name': senderName,
          'sender_role': role,
          'content': text,
          'timestamp': DateTime.now().toLocal().toString().split(' ')[1].substring(0, 5), // HH:mm
          'created_at': DateTime.now().toIso8601String(),
        })
        .select()
        .single();
    return response;
  }

  // ─── CONFIGURAÇÕES DO SISTEMA ─────────────────────────────────

  static Future<Map<String, dynamic>> getSystemSettings() async {
    try {
      final data = await client.from('system_settings').select('*').maybeSingle();
      return data ?? {
        'points_per_report': 50,
        'points_on_resolve': 100,
        'global_alert': '',
        'maintenance_mode': false,
      };
    } catch (e) {
      return {
        'points_per_report': 50,
        'points_on_resolve': 100,
        'global_alert': '',
        'maintenance_mode': false,
      };
    }
  }

  static Future<void> updateSystemSettings(Map<String, dynamic> settings) async {
    await client.from('system_settings').upsert({
      'id': 1,
      ...settings,
    });
  }

  // ─── NOTIFICAÇÕES ─────────────────────────────────────────────

  static Future<List<dynamic>> getNotifications(int userId) async {
    final response = await client
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', ascending: false);
    return response;
  }

  static Future<void> markNotificationAsRead(int id) async {
    await client.from('notifications').update({'is_read': true}).eq('id', id);
  }

  static Future<void> addNotification({
    required int userId,
    required String title,
    required String message,
    String type = 'info',
  }) async {
    try {
      await client.from('notifications').insert({
        'user_id': userId,
        'title': title,
        'message': message,
        'type': type,
        'is_read': false,
        'created_at': DateTime.now().toIso8601String(),
      });
    } catch (e) {
      print('Erro ao adicionar notificação: $e');
    }
  }

  // ─── CONQUISTAS / MEDALHAS ────────────────────────────────────

  static Future<List<dynamic>> getUserBadges(int userId) async {
    final response = await client
        .from('user_badges')
        .select('*, badges(*)')
        .eq('user_id', userId);
    return response;
  }

  static Future<void> checkAndAwardBadges(int userId) async {
    try {
      // Garante medalhas básicas
      final badges = await client.from('badges').select('*');
      if (badges.isEmpty) {
        await client.from('badges').insert([
          {
            'name': 'Pioneiro',
            'description': 'Fez seu primeiro reporte na plataforma.',
            'requirement_type': 'reports',
            'requirement_count': 1,
            'icon': 'Award'
          },
          {
            'name': 'Olhos de Lince',
            'description': 'Fez 5 reportes de problemas na cidade.',
            'requirement_type': 'reports',
            'requirement_count': 5,
            'icon': 'Star'
          },
          {
            'name': 'Mestre da Resolução',
            'description': 'Teve sua primeira ocorrência resolvida.',
            'requirement_type': 'resolves',
            'requirement_count': 1,
            'icon': 'CheckCircle'
          }
        ]);
      }

      final allBadges = await client.from('badges').select('*');
      final userBadges = await client.from('user_badges').select('badge_id').eq('user_id', userId);
      final earnedBadgeIds = (userBadges as List).map((ub) => ub['badge_id']).toList();

      final reports = await getReportsByUser(userId);
      final reportsCount = reports.length;
      final resolvedCount = reports.where((r) => r['status'] == 'Resolvido').length;

      for (var badge in allBadges) {
        if (earnedBadgeIds.contains(badge['id'])) continue;

        bool awarded = false;
        if (badge['requirement_type'] == 'reports' && reportsCount >= (badge['requirement_count'] as int)) {
          awarded = true;
        }
        if (badge['requirement_type'] == 'resolves' && resolvedCount >= (badge['requirement_count'] as int)) {
          awarded = true;
        }

        if (awarded) {
          await client.from('user_badges').insert({
            'user_id': userId,
            'badge_id': badge['id'],
          });
          await addNotification(
            userId: userId,
            title: 'Nova Conquista! 🏆',
            message: 'Você ganhou a medalha: ${badge['name']}',
            type: 'success',
          );
        }
      }
    } catch (e) {
      print('Erro ao checar/conceder medalhas: $e');
    }
  }

  // ─── SOLICITAÇÕES DE PARCERIA ────────────────────────────────────

  static Future<void> addPartnerRequest({
    required String empresa,
    required String cnpj,
    required String responsavel,
    required String email,
    required String telefone,
    required String segmento,
    required String beneficios,
    int? userId,
  }) async {
    final Map<String, dynamic> insertData = {
      'empresa': empresa,
      'cnpj': cnpj,
      'responsavel': responsavel,
      'email': email,
      'telefone': telefone,
      'segmento': segmento,
      'beneficios': beneficios,
      'status': 'pendente',
    };
    if (userId != null) {
      insertData['user_id'] = userId;
    }
    await client.from('partner_requests').insert(insertData);
  }

  static Future<List<dynamic>> getPartnerRequests() async {
    final response = await client
        .from('partner_requests')
        .select('*')
        .order('created_at', ascending: false);
    return response;
  }

  static Future<Map<String, dynamic>> resolvePartnerRequest(
      int requestId, bool accept) async {
    final updated = await client
        .from('partner_requests')
        .update({'status': accept ? 'aprovado' : 'recusado'})
        .eq('id', requestId)
        .select()
        .single();

    if (accept && updated['user_id'] != null) {
      await client
          .from('users')
          .update({'role': 'parceiro'})
          .eq('id', updated['user_id']);
    }

    return updated;
  }
}
