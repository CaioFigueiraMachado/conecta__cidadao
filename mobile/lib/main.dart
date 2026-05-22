import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'services/supabase_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Inicializa o Supabase com as credenciais do usuário
  await Supabase.initialize(
    url: 'https://ilmubcdolveaasjhdzwl.supabase.co',
    anonKey:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsbXViY2RvbHZlYWFzamhkendsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0MTg3NDksImV4cCI6MjA4ODk5NDc0OX0.QPoM1lfKFLjCIwXwk_m-AOtcF6Ncue83T9VW-8TMPYw',
  );

  runApp(const ConectaCidadaoApp());
}

class ConectaCidadaoApp extends StatelessWidget {
  const ConectaCidadaoApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Conecta Cidadão',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF2563EB),
          primary: const Color(0xFF2563EB),
          secondary: const Color(0xFF4F46E5),
          background: const Color(0xFF0F172A),
        ),
        textTheme: GoogleFonts.interTextTheme(Theme.of(context).textTheme),
      ),
      home: const WelcomeScreen(),
    );
  }
}

// Global Auth State Helper
class AuthSession {
  static Map<String, dynamic>? currentUser;

  static void logout() {
    currentUser = null;
  }
}

// ─── TELA DE BEM-VINDO / AUTENTICAÇÃO ───────────────────────────────────

class WelcomeScreen extends StatefulWidget {
  const WelcomeScreen({super.key});

  @override
  State<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends State<WelcomeScreen> {
  bool _isLogin = true;
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _isLoading = false;
  String? _errorMessage;

  Future<void> _handleSubmit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final email = _emailController.text.trim();
      final password = _passwordController.text.trim();

      if (_isLogin) {
        final user = await SupabaseService.findUserByEmail(email);
        if (user == null) {
          throw Exception('Usuário não encontrado. Crie uma conta!');
        }
        if (user['password'] != password) {
          throw Exception('E-mail ou senha incorretos.');
        }
        AuthSession.currentUser = user;
      } else {
        final name = _nameController.text.trim();
        final newUser = await SupabaseService.registerUser(name, email, password);
        AuthSession.currentUser = newUser;
      }

      if (mounted) {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (context) => const HomeScreen()),
        );
      }
    } catch (e) {
      setState(() {
        _errorMessage = e.toString().replaceAll('Exception:', '').trim();
      });
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFF0F172A), Color(0xFF1E293B)],
          ),
        ),
        child: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  const SizedBox(height: 40),
                  // Logo
                  Container(
                    width: 72,
                    height: 72,
                    decoration: BoxDecoration(
                      color: const Color(0xFF2563EB).withOpacity(0.1),
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: const Color(0xFF2563EB).withOpacity(0.3),
                        width: 2,
                      ),
                    ),
                    child: const Center(
                      child: Text(
                        '🏙️',
                        style: TextStyle(fontSize: 36),
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'Conecta Cidadão',
                    style: GoogleFonts.outfit(
                      fontSize: 32,
                      fontWeight: FontWeight.black,
                      color: Colors.white,
                      letterSpacing: -0.5,
                    ),
                  ),
                  Text(
                    'Sua voz transforma a cidade',
                    style: GoogleFonts.inter(
                      fontSize: 14,
                      fontWeight: FontWeight.medium,
                      color: const Color(0xFF94A3B8),
                    ),
                  ),
                  const SizedBox(height: 48),

                  // Card do Formulário
                  Container(
                    padding: const EdgeInsets.all(24),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.03),
                      borderRadius: BorderRadius.circular(32),
                      border: Border.all(
                        color: Colors.white.withOpacity(0.05),
                        width: 1,
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          _isLogin ? 'Acesse sua conta' : 'Crie sua conta',
                          style: GoogleFonts.outfit(
                            fontSize: 22,
                            fontWeight: FontWeight.extrabold,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Row(
                          children: [
                            Text(
                              _isLogin ? 'Ou ' : 'Já tem uma conta? ',
                              style: const TextStyle(
                                color: Color(0xFF94A3B8),
                                fontSize: 13,
                              ),
                            ),
                            GestureDetector(
                              onTap: () {
                                setState(() {
                                  _isLogin = !_isLogin;
                                  _errorMessage = null;
                                });
                              },
                              child: Text(
                                _isLogin ? 'cadastre-se agora' : 'faça login aqui',
                                style: const TextStyle(
                                  color: Color(0xFF2563EB),
                                  fontWeight: FontWeight.bold,
                                  fontSize: 13,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 24),

                        if (_errorMessage != null) ...[
                          Container(
                            padding: const EdgeInsets.all(12),
                            width: double.infinity,
                            decoration: BoxDecoration(
                              color: Colors.red.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: Colors.red.withOpacity(0.3),
                              ),
                            ),
                            child: Text(
                              _errorMessage!,
                              style: const TextStyle(
                                color: Colors.redAccent,
                                fontSize: 13,
                                fontWeight: FontWeight.semibold,
                              ),
                            ),
                          ),
                          const SizedBox(height: 16),
                        ],

                        if (!_isLogin) ...[
                          Text(
                            'Nome Completo',
                            style: GoogleFonts.inter(
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                              color: const Color(0xFF94A3B8),
                            ),
                          ),
                          const SizedBox(height: 6),
                          TextFormField(
                            controller: _nameController,
                            style: const TextStyle(color: Colors.white),
                            decoration: _inputDecoration('Ex: João da Silva'),
                            validator: (val) {
                              if (!_isLogin && (val == null || val.trim().isEmpty)) {
                                return 'Por favor, informe seu nome';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 16),
                        ],

                        Text(
                          'E-mail',
                          style: GoogleFonts.inter(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: const Color(0xFF94A3B8),
                          ),
                        ),
                        const SizedBox(height: 6),
                        TextFormField(
                          controller: _emailController,
                          keyboardType: TextInputType.emailAddress,
                          style: const TextStyle(color: Colors.white),
                          decoration: _inputDecoration('seu@email.com'),
                          validator: (val) {
                            if (val == null || val.trim().isEmpty) {
                              return 'Por favor, informe seu e-mail';
                            }
                            if (!val.contains('@')) {
                              return 'E-mail inválido';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 16),

                        Text(
                          'Senha',
                          style: GoogleFonts.inter(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: const Color(0xFF94A3B8),
                          ),
                        ),
                        const SizedBox(height: 6),
                        TextFormField(
                          controller: _passwordController,
                          obscureText: true,
                          style: const TextStyle(color: Colors.white),
                          decoration: _inputDecoration('••••••••'),
                          validator: (val) {
                            if (val == null || val.trim().length < 6) {
                              return 'A senha deve conter no mínimo 6 caracteres';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 28),

                        // Botão Enviar
                        SizedBox(
                          width: double.infinity,
                          height: 54,
                          child: ElevatedButton(
                            onPressed: _isLoading ? null : _handleSubmit,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: const Color(0xFF2563EB),
                              foregroundColor: Colors.white,
                              disabledBackgroundColor:
                                  const Color(0xFF2563EB).withOpacity(0.5),
                              elevation: 4,
                              shadowColor: const Color(0xFF2563EB).withOpacity(0.3),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(16),
                              ),
                            ),
                            child: _isLoading
                                ? const SizedBox(
                                    width: 24,
                                    height: 24,
                                    child: CircularProgressIndicator(
                                      color: Colors.white,
                                      strokeWidth: 2.5,
                                    ),
                                  )
                                : Text(
                                    _isLogin ? 'Entrar' : 'Criar Conta e Entrar',
                                    style: const TextStyle(
                                      fontSize: 15,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(String hint) {
    return InputDecoration(
      hintText: hint,
      hintStyle: const TextStyle(color: Color(0xFF475569)),
      filled: true,
      fillColor: Colors.white.withOpacity(0.05),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: BorderSide.none,
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: BorderSide(color: Colors.white.withOpacity(0.05)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: Color(0xFF2563EB), width: 1.5),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: Colors.redAccent),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: Colors.redAccent, width: 1.5),
      ),
    );
  }
}

// ─── HOME COM NAVEGAÇÃO DE ABAS ────────────────────────────────────────

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentTab = 0;
  String _currentRole = 'cidadao'; // 'cidadao' | 'orgao' | 'parceiro' | 'admin'

  // Notificações locais temporárias
  final List<Map<String, dynamic>> _notifications = [];

  @override
  void initState() {
    super.initState();
    // Força o papel correto se já tiver cadastrado no banco
    if (AuthSession.currentUser != null) {
      _currentRole = AuthSession.currentUser!['role'] ?? 'cidadao';
      _loadNotifications();
    }
  }

  void _loadNotifications() async {
    try {
      final notifs = await SupabaseService.getNotifications(
          AuthSession.currentUser!['id']);
      setState(() {
        _notifications.clear();
        _notifications.addAll(notifs.cast<Map<String, dynamic>>());
      });
    } catch (e) {
      print('Erro ao carregar notificações: $e');
    }
  }

  void _onRoleChanged(String role) {
    setState(() {
      _currentRole = role;
    });
  }

  void _refreshUserProfile() async {
    if (AuthSession.currentUser == null) return;
    final updated = await SupabaseService.findUserByEmail(
        AuthSession.currentUser!['email']);
    if (updated != null) {
      setState(() {
        AuthSession.currentUser = updated;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final tabs = [
      DashboardTab(
        currentRole: _currentRole,
        onRoleChanged: _onRoleChanged,
        refreshProfile: _refreshUserProfile,
      ),
      ReportTab(onSuccess: () {
        setState(() {
          _currentTab = 0; // Vai para a Home / Ocorrências
        });
        _refreshUserProfile();
      }),
      BenefitsTab(refreshProfile: _refreshUserProfile),
      ProfileTab(onLogout: () {
        AuthSession.logout();
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (context) => const WelcomeScreen()),
        );
      }),
    ];

    // Info do header
    String welcomeName = AuthSession.currentUser?['name'] ?? 'Usuário';
    String avatarUrl =
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=120';

    if (_currentRole == 'orgao') {
      welcomeName = 'Secretaria de Obras';
      avatarUrl =
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=120';
    } else if (_currentRole == 'parceiro') {
      welcomeName = 'Parceiro Comercial';
      avatarUrl =
          'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?q=80&w=120';
    } else if (_currentRole == 'admin') {
      welcomeName = 'Administrador Geral';
      avatarUrl =
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=120';
    }

    return Scaffold(
      backgroundColor: const Color(0xFF0F172A),
      body: SafeArea(
        child: Column(
          children: [
            // Top Bar
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.between,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          border: Border.all(
                            color: const Color(0xFF2563EB),
                            width: 2,
                          ),
                          image: DecorationImage(
                            image: NetworkImage(avatarUrl),
                            fit: BoxFit.cover,
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'ÁREA DE TRABALHO',
                            style: TextStyle(
                              fontSize: 9,
                              fontWeight: FontWeight.w900,
                              color: Color(0xFF64748B),
                              letterSpacing: 1.5,
                            ),
                          ),
                          Text(
                            welcomeName,
                            style: GoogleFonts.outfit(
                              fontSize: 16,
                              fontWeight: FontWeight.black,
                              color: Colors.white,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                  // Notificação button
                  GestureDetector(
                    onTap: () {
                      _showNotificationsDialog();
                    },
                    child: Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.03),
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: Colors.white.withOpacity(0.05),
                        ),
                      ),
                      child: Stack(
                        alignment: Alignment.center,
                        children: [
                          const Text('🔔', style: TextStyle(fontSize: 18)),
                          if (_notifications.isNotEmpty)
                            Positioned(
                              top: 10,
                              right: 10,
                              child: Container(
                                width: 7,
                                height: 7,
                                decoration: const BoxDecoration(
                                  color: Colors.orange,
                                  shape: BoxShape.circle,
                                ),
                              ),
                            )
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),

            // Tab View Content
            Expanded(
              child: tabs[_currentTab],
            ),
          ],
        ),
      ),
      bottomNavigationBar: Container(
        height: 80,
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.02),
          border: Border(
            top: BorderSide(
              color: Colors.white.withOpacity(0.05),
              width: 1,
            ),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            _buildTabItem(0, '🏠', 'Início'),
            _buildTabItem(1, '➕', 'Reportar'),
            _buildTabItem(2, '🎁', 'Clube'),
            _buildTabItem(3, '👤', 'Perfil'),
          ],
        ),
      ),
    );
  }

  Widget _buildTabItem(int index, String emoji, String label) {
    final isSelected = _currentTab == index;
    return GestureDetector(
      onTap: () {
        setState(() {
          _currentTab = index;
        });
        _refreshUserProfile();
        _loadNotifications();
      },
      child: Container(
        color: Colors.transparent,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              emoji,
              style: TextStyle(
                fontSize: 20,
                color: isSelected ? const Color(0xFF2563EB) : const Color(0xFF64748B),
              ),
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 9,
                fontWeight: isSelected ? FontWeight.w900 : FontWeight.bold,
                color: isSelected ? const Color(0xFF2563EB) : const Color(0xFF64748B),
                letterSpacing: 0.5,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showNotificationsDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E293B),
        title: Text(
          'Suas Notificações',
          style: GoogleFonts.outfit(
            color: Colors.white,
            fontWeight: FontWeight.bold,
          ),
        ),
        content: SizedBox(
          width: double.maxFinite,
          height: 350,
          child: _notifications.isEmpty
              ? const Center(
                  child: Text(
                    'Nenhuma notificação encontrada.',
                    style: TextStyle(color: Color(0xFF94A3B8)),
                  ),
                )
              : ListView.builder(
                  itemCount: _notifications.length,
                  itemBuilder: (context, index) {
                    final item = _notifications[index];
                    return Container(
                      margin: const EdgeInsets.only(bottom: 10),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.03),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                          color: Colors.white.withOpacity(0.05),
                        ),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item['title'] ?? 'Notificação',
                            style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                              fontSize: 13,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            item['message'] ?? '',
                            style: const TextStyle(
                              color: Color(0xFF94A3B8),
                              fontSize: 11,
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                ),
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
            },
            child: const Text('Fechar'),
          ),
        ],
      ),
    );
  }
}

// ─── TAB 1: DASHBOARD DINÂMICO POR PAPEL ───────────────────────────────

class DashboardTab extends StatefulWidget {
  final String currentRole;
  final Function(String) onRoleChanged;
  final VoidCallback refreshProfile;

  const DashboardTab({
    super.key,
    required this.currentRole,
    required this.onRoleChanged,
    required this.refreshProfile,
  });

  @override
  State<DashboardTab> createState() => _DashboardTabState();
}

class _DashboardTabState extends State<DashboardTab> {
  // Estado das Ocorrências
  List<dynamic> _allReports = [];
  bool _isLoadingReports = true;

  // Estado dos Vouchers
  List<dynamic> _redeemedVouchers = [];

  // Parâmetros administrativos
  final _pointsPerReportController = TextEditingController();
  final _pointsOnResolveController = TextEditingController();

  // Novo Voucher parceiro
  final _voucherNome = TextEditingController();
  final _voucherPontos = TextEditingController();
  final _voucherDescricao = TextEditingController();

  @override
  void initState() {
    super.initState();
    _fetchDashboardData();
  }

  @override
  void didUpdateWidget(covariant DashboardTab oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.currentRole != widget.currentRole) {
      _fetchDashboardData();
    }
  }

  Future<void> _fetchDashboardData() async {
    setState(() {
      _isLoadingReports = true;
    });

    try {
      final reports = await SupabaseService.getAllReports();
      setState(() {
        _allReports = reports;
      });

      // Se admin, carrega parâmetros
      if (widget.currentRole == 'admin') {
        final settings = await SupabaseService.getSystemSettings();
        _pointsPerReportController.text =
            (settings['points_per_report'] ?? 50).toString();
        _pointsOnResolveController.text =
            (settings['points_on_resolve'] ?? 100).toString();
      }

      // Se parceiro ou admin, carrega resgates de cupons
      if (widget.currentRole == 'parceiro') {
        final resgates = await SupabaseService.getRedeemedByPartner('Starbucks');
        setState(() {
          _redeemedVouchers = resgates;
        });
      }
    } catch (e) {
      print('Erro ao carregar dados do dashboard: $e');
    } finally {
      setState(() {
        _isLoadingReports = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Role Selector Bar
          Container(
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.03),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: Colors.white.withOpacity(0.05),
              ),
            ),
            child: Row(
              children: [
                _buildRoleBtn('cidadao', 'Cidadão'),
                _buildRoleBtn('orgao', 'Órgão'),
                _buildRoleBtn('parceiro', 'Parceiro'),
                _buildRoleBtn('admin', 'Admin'),
              ],
            ),
          ),
          const SizedBox(height: 24),

          // Dynamic Content
          Expanded(
            child: _isLoadingReports
                ? const Center(
                    child: CircularProgressIndicator(color: Color(0xFF2563EB)),
                  )
                : RefreshIndicator(
                    onRefresh: _fetchDashboardData,
                    child: SingleChildScrollView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      child: _buildRoleContent(),
                    ),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildRoleBtn(String role, String label) {
    final isSelected = widget.currentRole == role;
    return Expanded(
      child: GestureDetector(
        onTap: () {
          widget.onRoleChanged(role);
        },
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: isSelected ? const Color(0xFF2563EB) : Colors.transparent,
            borderRadius: BorderRadius.circular(16),
            shadow: isSelected
                ? [
                    BoxShadow(
                      color: const Color(0xFF2563EB).withOpacity(0.2),
                      blurRadius: 8,
                      offset: const Offset(0, 2),
                    )
                  ]
                : null,
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w900,
              color: isSelected ? Colors.white : const Color(0xFF64748B),
              letterSpacing: 0.5,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildRoleContent() {
    switch (widget.currentRole) {
      case 'cidadao':
        return _buildCidadaoContent();
      case 'orgao':
        return _buildOrgaoContent();
      case 'parceiro':
        return _buildParceiroContent();
      case 'admin':
        return _buildAdminContent();
      default:
        return const SizedBox();
    }
  }

  // ─── A. DASHBOARD CIDADÃO ──────────────────────────

  Widget _buildCidadaoContent() {
    final points = AuthSession.currentUser?['pontos'] as int? ?? 0;
    final level = (points / 150).floor() + 1;
    final pointsRemaining = 150 - (points % 150);
    final progress = (points % 150) / 150;

    final myReports = _allReports
        .where((r) => r['user_id'] == AuthSession.currentUser?['id'])
        .toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Gamification Card
        Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF2563EB), Color(0xFF4F46E5)],
            ),
            borderRadius: BorderRadius.circular(32),
            boxShadow: [
              BoxShadow(
                color: const Color(0xFF2563EB).withOpacity(0.25),
                blurRadius: 20,
                offset: const Offset(0, 10),
              )
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'NÍVEL DE ENGAJAMENTO',
                style: TextStyle(
                  fontSize: 9,
                  fontWeight: FontWeight.w900,
                  color: Color(0xFFBFDBFE),
                  letterSpacing: 1.5,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                'Guardião Urbano - Nvl $level',
                style: GoogleFonts.outfit(
                  fontSize: 22,
                  fontWeight: FontWeight.black,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 28),
              Row(
                mainAxisAlignment: MainAxisAlignment.between,
                children: [
                  Text(
                    '$points pts acumulados',
                    style: const TextStyle(
                      color: Color(0xFFEFF6FF),
                      fontSize: 12,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                  Text(
                    'Faltam $pointsRemaining pts',
                    style: const TextStyle(
                      color: Color(0xFFBFDBFE),
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              ClipRRect(
                borderRadius: BorderRadius.circular(10),
                child: LinearProgressIndicator(
                  value: progress,
                  minHeight: 8,
                  backgroundColor: const Color(0xFF1E3A8A).withOpacity(0.4),
                  valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFFFBBF24)),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 32),

        // Seus Reportes Recentes
        Row(
          mainAxisAlignment: MainAxisAlignment.between,
          children: [
            Text(
              'Seus Reportes Recentes',
              style: GoogleFonts.outfit(
                fontSize: 15,
                fontWeight: FontWeight.extrabold,
                color: Colors.white,
              ),
            ),
            GestureDetector(
              onTap: _fetchDashboardData,
              child: const Text(
                'ATUALIZAR',
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF2563EB),
                  letterSpacing: 1,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),

        if (myReports.isEmpty)
          Container(
            padding: const EdgeInsets.all(28),
            width: double.infinity,
            alignment: Alignment.center,
            child: const Text(
              'Nenhum chamado aberto ainda.\nClique em Reportar para enviar o primeiro!',
              textAlign: TextAlign.center,
              style: TextStyle(color: Color(0xFF64748B), fontSize: 13),
            ),
          )
        else
          ListView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: myReports.length,
            itemBuilder: (context, index) {
              final item = myReports[index];
              return _buildReportCard(item);
            },
          ),
      ],
    );
  }

  Widget _buildReportCard(Map<String, dynamic> item) {
    Color statusColor = Colors.orange;
    String statusText = item['status'] ?? 'Pendente';
    if (statusText == 'Em Andamento') statusColor = Colors.purple;
    if (statusText == 'Resolvido') statusColor = Colors.emerald;

    return GestureDetector(
      onTap: () {
        _showReportDetailDialog(item);
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.02),
          borderRadius: BorderRadius.circular(24),
          border: Border.all(
            color: Colors.white.withOpacity(0.04),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.between,
          children: [
            Row(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: statusColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  alignment: Alignment.center,
                  child: Text(
                    item['categoria'] == '💡 Iluminação'
                        ? '💡'
                        : item['categoria'] == '🗑️ Lixo'
                            ? '🗑️'
                            : item['categoria'] == '🚨 Segurança'
                                ? '🚨'
                                : '⚠️',
                    style: const TextStyle(fontSize: 20),
                  ),
                ),
                const SizedBox(width: 14),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      item['titulo'] ?? 'Ocorrência',
                      style: GoogleFonts.inter(
                        fontSize: 13,
                        fontWeight: FontWeight.extrabold,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      item['local'] ?? 'São Paulo',
                      style: const TextStyle(
                        fontSize: 10,
                        color: Color(0xFF64748B),
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ],
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
              decoration: BoxDecoration(
                color: statusColor.withOpacity(0.08),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: statusColor.withOpacity(0.2)),
              ),
              child: Text(
                statusText.toUpperCase(),
                style: TextStyle(
                  color: statusColor,
                  fontSize: 8,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 0.5,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ─── B. DASHBOARD ÓRGÃO PÚBLICO ───────────────────────

  Widget _buildOrgaoContent() {
    final activeReports =
        _allReports.where((r) => r['status'] != 'Resolvido').toList();
    final resolvedCount =
        _allReports.where((r) => r['status'] == 'Resolvido').length;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Estatísticas do Órgão
        Row(
          children: [
            Expanded(
              child: _buildMetricCard(
                'CHAMADOS ATIVOS',
                '${activeReports.length}',
                '↑ ${activeReports.where((r) => r['urgencia'] == 'Alta').length} Urgentes',
                Colors.orangeAccent,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildMetricCard(
                'RESOLVIDOS',
                '$resolvedCount',
                '✓ Eficiência Total',
                Colors.emerald,
              ),
            ),
          ],
        ),
        const SizedBox(height: 32),

        // Fila de Demandas Prioritárias
        Text(
          'Fila de Demandas Prioritárias',
          style: GoogleFonts.outfit(
            fontSize: 15,
            fontWeight: FontWeight.extrabold,
            color: Colors.white,
          ),
        ),
        const SizedBox(height: 16),

        if (activeReports.isEmpty)
          Container(
            padding: const EdgeInsets.all(28),
            width: double.infinity,
            alignment: Alignment.center,
            child: const Text(
              'Parabéns! Nenhuma ocorrência pendente.',
              style: TextStyle(color: Color(0xFF64748B), fontSize: 13),
            ),
          )
        else
          ListView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: activeReports.length,
            itemBuilder: (context, index) {
              final item = activeReports[index];
              return _buildAgencyDemandCard(item);
            },
          ),
      ],
    );
  }

  Widget _buildMetricCard(
      String title, String val, String sub, Color color) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.02),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: Colors.white.withOpacity(0.04)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              fontSize: 8,
              fontWeight: FontWeight.w900,
              color: Color(0xFF64748B),
              letterSpacing: 1,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            val,
            style: GoogleFonts.outfit(
              fontSize: 28,
              fontWeight: FontWeight.black,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            sub,
            style: TextStyle(
              fontSize: 9,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAgencyDemandCard(Map<String, dynamic> item) {
    Color urgencyColor = Colors.orange;
    if (item['urgencia'] == 'Alta') urgencyColor = Colors.red;
    if (item['urgencia'] == 'Baixa') urgencyColor = Colors.blue;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.02),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: Colors.white.withOpacity(0.04)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.between,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      item['titulo'] ?? 'Ocorrência',
                      style: GoogleFonts.inter(
                        fontSize: 13,
                        fontWeight: FontWeight.extrabold,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      item['local'] ?? 'São Paulo',
                      style: const TextStyle(
                        fontSize: 10,
                        color: Color(0xFF64748B),
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: urgencyColor.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: urgencyColor.withOpacity(0.2)),
                ),
                child: Text(
                  (item['urgencia'] ?? 'Média').toUpperCase(),
                  style: TextStyle(
                    color: urgencyColor,
                    fontSize: 8,
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              if (item['status'] == 'Pendente')
                Expanded(
                  child: _actionBtn(
                    'Iniciar Trabalho',
                    Colors.purple,
                    () async {
                      await SupabaseService.updateReportStatus(
                          item['id'], 'Em Andamento');
                      _fetchDashboardData();
                    },
                  ),
                ),
              if (item['status'] == 'Em Andamento')
                Expanded(
                  child: _actionBtn(
                    'Marcar como Resolvido',
                    Colors.emerald,
                    () async {
                      await SupabaseService.updateReportStatus(
                          item['id'], 'Resolvido');
                      _fetchDashboardData();
                    },
                  ),
                ),
              const SizedBox(width: 8),
              GestureDetector(
                onTap: () {
                  _showReportDetailDialog(item);
                },
                child: Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.04),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  alignment: Alignment.center,
                  child: const Text('💬', style: TextStyle(fontSize: 14)),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _actionBtn(String label, Color color, VoidCallback onTap) {
    return SizedBox(
      height: 36,
      child: ElevatedButton(
        onPressed: onTap,
        style: ElevatedButton.styleFrom(
          backgroundColor: color,
          foregroundColor: Colors.white,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
        child: Text(
          label,
          style: const TextStyle(fontSize: 10, fontWeight: FontWeight.black),
        ),
      ),
    );
  }

  // ─── C. DASHBOARD PARCEIRO COMERCIAL ───────────────────

  Widget _buildParceiroContent() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Desempenho Card
        Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [Color(0xFF8B5CF6), Color(0xFF6366F1)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: BorderRadius.circular(32),
            boxShadow: [
              BoxShadow(
                color: const Color(0xFF8B5CF6).withOpacity(0.25),
                blurRadius: 20,
                offset: const Offset(0, 10),
              )
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'PAINEL DE RESULTADOS',
                style: TextStyle(
                  fontSize: 9,
                  fontWeight: FontWeight.w900,
                  color: Color(0xFFDDD6FE),
                  letterSpacing: 1.5,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                'Desempenho Comercial',
                style: GoogleFonts.outfit(
                  fontSize: 22,
                  fontWeight: FontWeight.black,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 24),
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Cupons Resgatados',
                          style: TextStyle(
                              color: Color(0xFFC084FC),
                              fontSize: 10,
                              fontWeight: FontWeight.bold),
                        ),
                        Text(
                          '${_redeemedVouchers.length} cupons',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 20,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Estimativa de Retorno',
                          style: TextStyle(
                              color: Color(0xFFC084FC),
                              fontSize: 10,
                              fontWeight: FontWeight.bold),
                        ),
                        Text(
                          'R\$ ${(_redeemedVouchers.length * 15.0).toStringAsFixed(0)}',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 20,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 28),

        // Cadastrar Recompensa Form
        Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: Colors.white.withOpacity(0.02),
            borderRadius: BorderRadius.circular(28),
            border: Border.all(color: Colors.white.withOpacity(0.04)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Criar Recompensa Comercial',
                style: GoogleFonts.outfit(
                  fontSize: 14,
                  fontWeight: FontWeight.extrabold,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: _voucherNome,
                style: const TextStyle(color: Colors.white, fontSize: 13),
                decoration: _formInputDec('Nome do cupom (Ex: 15% Desconto Café)'),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _voucherPontos,
                      keyboardType: TextInputType.number,
                      style: const TextStyle(color: Colors.white, fontSize: 13),
                      decoration: _formInputDec('Pontos (Ex: 100)'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: TextField(
                      controller: _voucherDescricao,
                      style: const TextStyle(color: Colors.white, fontSize: 13),
                      decoration: _formInputDec('Categoria (Ex: Café)'),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              SizedBox(
                width: double.infinity,
                height: 48,
                child: ElevatedButton(
                  onPressed: () async {
                    if (_voucherNome.text.isEmpty || _voucherPontos.text.isEmpty) {
                      return;
                    }
                    try {
                      await SupabaseService.addBenefit(
                        nome: _voucherNome.text,
                        categoria: _voucherDescricao.text.isEmpty
                            ? 'Geral'
                            : _voucherDescricao.text,
                        pontos: int.tryParse(_voucherPontos.text) ?? 100,
                        empresa: 'Starbucks',
                        code: MathUtility.generateCode(),
                        imagem: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=150',
                        descricao: 'Cupom exclusivo Conecta Cidadão',
                        partnerId: AuthSession.currentUser?['id'] ?? 1,
                      );
                      _voucherNome.clear();
                      _voucherPontos.clear();
                      _voucherDescricao.clear();
                      _fetchDashboardData();
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Voucher criado com sucesso!')),
                      );
                    } catch (e) {
                      print(e);
                    }
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF8B5CF6),
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: const Text('CRIAR VOUCHER',
                      style: TextStyle(fontWeight: FontWeight.bold, fontSize: 11)),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  InputDecoration _formInputDec(String hint) {
    return InputDecoration(
      hintText: hint,
      hintStyle: const TextStyle(color: Color(0xFF475569), fontSize: 12),
      filled: true,
      fillColor: Colors.white.withOpacity(0.03),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide.none,
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: Colors.white.withOpacity(0.04)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: Color(0xFF8B5CF6), width: 1.5),
      ),
    );
  }

  // ─── D. DASHBOARD ADMINISTRADOR ───────────────────────

  Widget _buildAdminContent() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Supabase Infrastructure Card
        Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: const Color(0xFF0F172A),
            borderRadius: BorderRadius.circular(32),
            border: Border.all(color: Colors.white.withOpacity(0.08)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.between,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'MÉTRICAS DE INFRAESTRUTURA',
                        style: TextStyle(
                          fontSize: 9,
                          fontWeight: FontWeight.w900,
                          color: Color(0xFF64748B),
                          letterSpacing: 1.5,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        'Status do Supabase',
                        style: GoogleFonts.outfit(
                          fontSize: 18,
                          fontWeight: FontWeight.black,
                          color: Colors.white,
                        ),
                      ),
                    ],
                  ),
                  Container(
                    width: 10,
                    height: 10,
                    decoration: const BoxDecoration(
                      color: Colors.emerald,
                      shape: BoxShape.circle,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _infraMetric('CPU', '12%'),
                  _infraMetric('Memória', '64%'),
                  _infraMetric('Banco RLS', 'Ativo'),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 28),

        // Configuração de Parâmetros
        Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: Colors.white.withOpacity(0.02),
            borderRadius: BorderRadius.circular(28),
            border: Border.all(color: Colors.white.withOpacity(0.04)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Parametrização do Sistema',
                style: GoogleFonts.outfit(
                  fontSize: 14,
                  fontWeight: FontWeight.extrabold,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: _pointsPerReportController,
                keyboardType: TextInputType.number,
                style: const TextStyle(color: Colors.white, fontSize: 13),
                decoration: _formInputDec('Pontos ganhos ao reportar (Ex: 50)'),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _pointsOnResolveController,
                keyboardType: TextInputType.number,
                style: const TextStyle(color: Colors.white, fontSize: 13),
                decoration: _formInputDec('Pontos ganhos na resolução (Ex: 100)'),
              ),
              const SizedBox(height: 16),
              SizedBox(
                width: double.infinity,
                height: 48,
                child: ElevatedButton(
                  onPressed: () async {
                    try {
                      final perReport =
                          int.tryParse(_pointsPerReportController.text) ?? 50;
                      final onResolve =
                          int.tryParse(_pointsOnResolveController.text) ?? 100;
                      await SupabaseService.updateSystemSettings({
                        'points_per_report': perReport,
                        'points_on_resolve': onResolve,
                      });
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Parâmetros salvos com sucesso!')),
                      );
                    } catch (e) {
                      print(e);
                    }
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF2563EB),
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: const Text('SALVAR CONFIGURAÇÃO',
                      style: TextStyle(fontWeight: FontWeight.bold, fontSize: 11)),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _infraMetric(String label, String val) {
    return Column(
      children: [
        Text(
          label,
          style: const TextStyle(color: Color(0xFF64748B), fontSize: 10, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 4),
        Text(
          val,
          style: GoogleFonts.outfit(
            color: Colors.white,
            fontSize: 16,
            fontWeight: FontWeight.black,
          ),
        ),
      ],
    );
  }

  // ─── TELA DETALHADA E CHAT DE OCORRÊNCIAS ───────────────────────────────

  void _showReportDetailDialog(Map<String, dynamic> report) async {
    final List<Map<String, dynamic>> messages = [];
    final textController = TextEditingController();

    // Carrega mensagens do banco
    try {
      final dbMsgs = await SupabaseService.getMessagesByReport(report['id']);
      messages.addAll(dbMsgs.cast<Map<String, dynamic>>());
    } catch (e) {
      print('Erro ao carregar chat: $e');
    }

    if (!mounted) return;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: const Color(0xFF1E293B),
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(32)),
      ),
      builder: (context) => StatefulBuilder(
        builder: (context, setModalState) {
          return Container(
            padding: EdgeInsets.only(
              bottom: MediaQuery.of(context).viewInsets.bottom + 20,
              top: 24,
              left: 20,
              right: 20,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.between,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          report['titulo'] ?? 'Ocorrência',
                          style: GoogleFonts.outfit(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        Text(
                          'Categoria: ${report['categoria']}',
                          style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
                        ),
                      ],
                    ),
                    IconButton(
                      icon: const Icon(Icons.close, color: Colors.white),
                      onPressed: () => Navigator.pop(context),
                    )
                  ],
                ),
                const SizedBox(height: 16),
                Text(
                  report['descricao'] ?? 'Sem descrição detalhada.',
                  style: const TextStyle(color: Colors.white70, fontSize: 13),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    const Icon(Icons.location_on, color: Color(0xFF2563EB), size: 16),
                    const SizedBox(width: 4),
                    Text(
                      report['local'] ?? 'São Paulo',
                      style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
                    ),
                  ],
                ),
                const Divider(height: 32, color: Colors.white12),

                // Chat do Chamado
                const Text(
                  'Atualizações e Mensagens',
                  style: TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                    fontSize: 14,
                  ),
                ),
                const SizedBox(height: 10),
                SizedBox(
                  height: 200,
                  child: ListView.builder(
                    itemCount: messages.length,
                    itemBuilder: (context, index) {
                      final msg = messages[index];
                      final isMe = msg['sender_id'] == AuthSession.currentUser?['id'];
                      return Align(
                        alignment: isMe ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 8),
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: isMe
                                ? const Color(0xFF2563EB).withOpacity(0.15)
                                : Colors.white.withOpacity(0.04),
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: isMe
                                  ? const Color(0xFF2563EB).withOpacity(0.3)
                                  : Colors.white.withOpacity(0.05),
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment:
                                isMe ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                            children: [
                              Text(
                                msg['sender_name'] ?? 'Usuário',
                                style: const TextStyle(
                                  color: Color(0xFF64748B),
                                  fontSize: 9,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                msg['content'] ?? '',
                                style: const TextStyle(color: Colors.white, fontSize: 12),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),

                // Campo de Texto Chat
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: textController,
                        style: const TextStyle(color: Colors.white, fontSize: 13),
                        decoration: InputDecoration(
                          hintText: 'Escreva uma mensagem...',
                          hintStyle: const TextStyle(color: Color(0xFF64748B)),
                          filled: true,
                          fillColor: Colors.white.withOpacity(0.03),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(16),
                            borderSide: BorderSide.none,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    GestureDetector(
                      onTap: () async {
                        if (textController.text.trim().isEmpty) return;
                        try {
                          final newMsg = await SupabaseService.addMessage(
                            reportId: report['id'],
                            senderId: AuthSession.currentUser?['id'] ?? 1,
                            senderName: AuthSession.currentUser?['name'] ?? 'Cidadão',
                            role: widget.currentRole,
                            text: textController.text,
                          );
                          setModalState(() {
                            messages.add(newMsg);
                          });
                          textController.clear();
                        } catch (e) {
                          print(e);
                        }
                      },
                      child: Container(
                        width: 48,
                        height: 48,
                        decoration: BoxDecoration(
                          color: const Color(0xFF2563EB),
                          borderRadius: BorderRadius.circular(16),
                        ),
                        alignment: Alignment.center,
                        child: const Icon(Icons.send, color: Colors.white, size: 18),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

// ─── TAB 2: CRIAR OCORRÊNCIA (REPORTAR FORM) ──────────────────────────

class ReportTab extends StatefulWidget {
  final VoidCallback onSuccess;

  const ReportTab({super.key, required this.onSuccess});

  @override
  State<ReportTab> createState() => _ReportTabState();
}

class _ReportTabState extends State<ReportTab> {
  final _titulo = TextEditingController();
  final _local = TextEditingController();
  final _descricao = TextEditingController();

  String _selectedCategory = '🛣️ Asfalto';
  String _selectedUrgency = 'Média';
  bool _isLoading = false;

  final List<String> _categories = [
    '🛣️ Asfalto',
    '💡 Iluminação',
    '🗑️ Lixo',
    '🚨 Segurança',
  ];

  final List<String> _urgencies = ['Baixa', 'Média', 'Alta'];

  Future<void> _handleSubmit() async {
    if (_titulo.text.trim().isEmpty || _local.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Por favor, preencha o Título e Local.')),
      );
      return;
    }

    setState(() {
      _isLoading = true;
    });

    try {
      await SupabaseService.addReport(
        titulo: _titulo.text.trim(),
        categoria: _selectedCategory,
        local: _local.text.trim(),
        descricao: _descricao.text.trim(),
        urgencia: _selectedUrgency,
        userId: AuthSession.currentUser?['id'] ?? 1,
      );

      _titulo.clear();
      _local.clear();
      _descricao.clear();

      if (mounted) {
        _showSuccessDialog();
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erro: $e')),
      );
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  void _showSuccessDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E293B),
        title: Text(
          'Ocorrência Enviada! 🎉',
          style: GoogleFonts.outfit(
            color: Colors.white,
            fontWeight: FontWeight.bold,
          ),
        ),
        content: const Text(
          'Muito obrigado! Sua denúncia ajuda a manter nossa cidade bem cuidada. Você acaba de receber pontos extras no clube!',
          style: TextStyle(color: Color(0xFF94A3B8)),
        ),
        actions: [
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              widget.onSuccess();
            },
            child: const Text('Ver Ocorrências'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(
            child: Column(
              children: [
                Text(
                  'Nova Ocorrência',
                  style: GoogleFonts.outfit(
                    fontSize: 22,
                    fontWeight: FontWeight.black,
                    color: Colors.white,
                  ),
                ),
                Text(
                  'SUA VOZ TRANSFORMA A CIDADE',
                  style: GoogleFonts.inter(
                    fontSize: 10,
                    fontWeight: FontWeight.w900,
                    color: const Color(0xFF64748B),
                    letterSpacing: 1,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 32),

          // Título
          _fieldLabel('O que aconteceu?'),
          const SizedBox(height: 6),
          TextField(
            controller: _titulo,
            style: const TextStyle(color: Colors.white),
            decoration: _reportInputDecoration('Ex: Postes apagados, lixo na calçada'),
          ),
          const SizedBox(height: 20),

          // Categorias
          _fieldLabel('Categoria'),
          const SizedBox(height: 10),
          SizedBox(
            height: 44,
            child: ListView.builder(
              scrollDirection: Axis.horizontal,
              itemCount: _categories.length,
              itemBuilder: (context, index) {
                final cat = _categories[index];
                final isSelected = _selectedCategory == cat;
                return GestureDetector(
                  onTap: () {
                    setState(() {
                      _selectedCategory = cat;
                    });
                  },
                  child: Container(
                    margin: const EdgeInsets.only(right: 8),
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: isSelected ? const Color(0xFF2563EB) : Colors.transparent,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: isSelected
                            ? const Color(0xFF2563EB)
                            : Colors.white.withOpacity(0.08),
                      ),
                    ),
                    child: Text(
                      cat,
                      style: TextStyle(
                        color: isSelected ? Colors.white : const Color(0xFF94A3B8),
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
          const SizedBox(height: 20),

          // Local
          _fieldLabel('Local / Endereço'),
          const SizedBox(height: 6),
          TextField(
            controller: _local,
            style: const TextStyle(color: Colors.white),
            decoration: _reportInputDecoration('Ex: Av. Paulista, 1000'),
          ),
          const SizedBox(height: 20),

          // Urgência
          _fieldLabel('Nível de Urgência'),
          const SizedBox(height: 10),
          Row(
            children: _urgencies.map((urg) {
              final isSelected = _selectedUrgency == urg;
              Color activeColor = const Color(0xFF2563EB);
              if (urg == 'Alta') activeColor = Colors.red;
              if (urg == 'Baixa') activeColor = Colors.blue;

              return Expanded(
                child: GestureDetector(
                  onTap: () {
                    setState(() {
                      _selectedUrgency = urg;
                    });
                  },
                  child: Container(
                    margin: const EdgeInsets.symmetric(horizontal: 4),
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: isSelected ? activeColor : Colors.transparent,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: isSelected ? activeColor : Colors.white.withOpacity(0.08),
                      ),
                    ),
                    child: Text(
                      urg.toUpperCase(),
                      style: TextStyle(
                        color: isSelected ? Colors.white : const Color(0xFF94A3B8),
                        fontWeight: FontWeight.w900,
                        fontSize: 10,
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 20),

          // Descrição
          _fieldLabel('Detalhes e Comentários'),
          const SizedBox(height: 6),
          TextField(
            controller: _descricao,
            maxLines: 3,
            style: const TextStyle(color: Colors.white),
            decoration: _reportInputDecoration('Forneça o máximo de detalhes possível...'),
          ),
          const SizedBox(height: 32),

          // Enviar Button
          SizedBox(
            width: double.infinity,
            height: 54,
            child: ElevatedButton(
              onPressed: _isLoading ? null : _handleSubmit,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF2563EB),
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
              child: _isLoading
                  ? const CircularProgressIndicator(color: Colors.white)
                  : const Text(
                      'ENVIAR OCORRÊNCIA',
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.black),
                    ),
            ),
          ),
          const SizedBox(height: 40),
        ],
      ),
    );
  }

  Widget _fieldLabel(String label) {
    return Text(
      label,
      style: const TextStyle(
        fontSize: 10,
        fontWeight: FontWeight.w900,
        color: Color(0xFF64748B),
        letterSpacing: 1,
      ),
    );
  }

  InputDecoration _reportInputDecoration(String hint) {
    return InputDecoration(
      hintText: hint,
      hintStyle: const TextStyle(color: Color(0xFF475569), fontSize: 13),
      filled: true,
      fillColor: Colors.white.withOpacity(0.03),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: BorderSide.none,
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: BorderSide(color: Colors.white.withOpacity(0.04)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: Color(0xFF2563EB), width: 1.5),
      ),
    );
  }
}

// ─── TAB 3: CLUBE DE BENEFÍCIOS (VOUCHERS SHOP) ─────────────────────────

class BenefitsTab extends StatefulWidget {
  final VoidCallback refreshProfile;

  const BenefitsTab({super.key, required this.refreshProfile});

  @override
  State<BenefitsTab> createState() => _BenefitsTabState();
}

class _BenefitsTabState extends State<BenefitsTab> {
  List<dynamic> _benefits = [];
  List<dynamic> _redeemed = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadBenefits();
  }

  Future<void> _loadBenefits() async {
    setState(() {
      _isLoading = true;
    });

    try {
      final shop = await SupabaseService.getAllBenefits();
      final history = await SupabaseService.getRedeemedBenefits(
          AuthSession.currentUser!['id']);

      setState(() {
        _benefits = shop;
        _redeemed = history;
      });
    } catch (e) {
      print('Erro ao carregar recompensas: $e');
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  void _handleRedeem(Map<String, dynamic> item) async {
    final points = AuthSession.currentUser?['pontos'] as int? ?? 0;
    final cost = item['pontos'] as int? ?? 100;

    if (points < cost) {
      showDialog(
        context: context,
        builder: (context) => AlertDialog(
          backgroundColor: const Color(0xFF1E293B),
          title: const Text('Pontos Insuficientes ❌', style: TextStyle(color: Colors.white)),
          content: const Text(
            'Infelizmente você ainda não possui pontos suficientes para este voucher. Faça mais reportes para ganhar pontos!',
            style: TextStyle(color: Color(0xFF94A3B8)),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('OK'),
            ),
          ],
        ),
      );
      return;
    }

    try {
      final res = await SupabaseService.redeemBenefit(
          AuthSession.currentUser!['id'], item);
      widget.refreshProfile();
      _loadBenefits();

      if (mounted) {
        _showRedeemedCodeDialog(res['code']);
      }
    } catch (e) {
      print(e);
    }
  }

  void _showRedeemedCodeDialog(String code) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E293B),
        title: Text(
          'Resgatado com sucesso! 🎉',
          style: GoogleFonts.outfit(
            color: Colors.white,
            fontWeight: FontWeight.bold,
          ),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Apresente este código no estabelecimento parceiro para liberar seu benefício:',
              style: TextStyle(color: Color(0xFF94A3B8)),
            ),
            const SizedBox(height: 20),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
              decoration: BoxDecoration(
                color: const Color(0xFF2563EB).withOpacity(0.1),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: const Color(0xFF2563EB).withOpacity(0.3),
                ),
              ),
              child: Text(
                code,
                style: GoogleFonts.outfit(
                  fontSize: 32,
                  fontWeight: FontWeight.black,
                  color: Colors.white,
                  letterSpacing: 2,
                ),
              ),
            ),
          ],
        ),
        actions: [
          ElevatedButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Confirmar'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final points = AuthSession.currentUser?['pontos'] as int? ?? 0;

    return _isLoading
        ? const Center(child: CircularProgressIndicator())
        : Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Column(
              children: [
                // Points balance header
                Row(
                  mainAxisAlignment: MainAxisAlignment.between,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Clube de Benefícios',
                          style: GoogleFonts.outfit(
                            fontSize: 20,
                            fontWeight: FontWeight.black,
                            color: Colors.white,
                          ),
                        ),
                        Text(
                          'SUA CIDADANIA VALE PRÊMIOS',
                          style: GoogleFonts.inter(
                            fontSize: 9,
                            fontWeight: FontWeight.w900,
                            color: const Color(0xFF64748B),
                            letterSpacing: 0.5,
                          ),
                        ),
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFBBF24).withOpacity(0.1),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: const Color(0xFFFBBF24).withOpacity(0.2),
                        ),
                      ),
                      child: Text(
                        '⭐ $points pts',
                        style: GoogleFonts.outfit(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: const Color(0xFFFBBF24),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),

                // Grid/List de Vouchers
                Expanded(
                  child: ListView(
                    children: [
                      // Recompensas Disponíveis
                      Text(
                        'Recompensas Disponíveis',
                        style: GoogleFonts.outfit(
                          fontSize: 14,
                          fontWeight: FontWeight.extrabold,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 12),
                      if (_benefits.isEmpty)
                        Container(
                          padding: const EdgeInsets.all(28),
                          alignment: Alignment.center,
                          child: const Text(
                            'Nenhuma recompensa ativa no momento.',
                            style: TextStyle(color: Color(0xFF64748B)),
                          ),
                        )
                      else
                        GridView.builder(
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: 2,
                            crossAxisSpacing: 12,
                            mainAxisSpacing: 12,
                            childAspectRatio: 0.72,
                          ),
                          itemCount: _benefits.length,
                          itemBuilder: (context, index) {
                            final item = _benefits[index] as Map<String, dynamic>;
                            return _buildBenefitGridItem(item);
                          },
                        ),

                      const SizedBox(height: 32),

                      // Expandable Historico de Resgates
                      if (_redeemed.isNotEmpty) ...[
                        Text(
                          'Seus Vouchers Resgatados',
                          style: GoogleFonts.outfit(
                            fontSize: 14,
                            fontWeight: FontWeight.extrabold,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 12),
                        ListView.builder(
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          itemCount: _redeemed.length,
                          itemBuilder: (context, index) {
                            final item = _redeemed[index];
                            return Container(
                              margin: const EdgeInsets.only(bottom: 10),
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: Colors.white.withOpacity(0.02),
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(
                                  color: Colors.white.withOpacity(0.04),
                                ),
                              ),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.between,
                                children: [
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        item['nome'] ?? 'Voucher',
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontWeight: FontWeight.bold,
                                          fontSize: 12,
                                        ),
                                      ),
                                      Text(
                                        'Código: ${item['code']}',
                                        style: const TextStyle(
                                          color: Color(0xFF2563EB),
                                          fontSize: 10,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ],
                                  ),
                                  Text(
                                    '-${item['pontos']} pts',
                                    style: const TextStyle(
                                      color: Colors.redAccent,
                                      fontSize: 11,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  )
                                ],
                              ),
                            );
                          },
                        ),
                        const SizedBox(height: 24),
                      ],
                    ],
                  ),
                ),
              ],
            ),
          );
  }

  Widget _buildBenefitGridItem(Map<String, dynamic> item) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.02),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(
          color: Colors.white.withOpacity(0.04),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Imagem
          Expanded(
            child: ClipRRect(
              borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Image.network(
                    item['imagem'] ??
                        'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=150',
                    fit: BoxFit.cover,
                  ),
                  Positioned(
                    top: 8,
                    right: 8,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.black.withOpacity(0.7),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        (item['categoria'] ?? 'Geral').toUpperCase(),
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 8,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          // Info e Botão
          Padding(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item['nome'] ?? 'Cupom',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.extrabold,
                    fontSize: 12,
                  ),
                ),
                Text(
                  item['empresa'] ?? 'Empresa Parceira',
                  style: const TextStyle(
                    color: Color(0xFF64748B),
                    fontSize: 9,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  height: 32,
                  child: ElevatedButton(
                    onPressed: () => _handleRedeem(item),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF2563EB),
                      foregroundColor: Colors.white,
                      padding: EdgeInsets.zero,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                    ),
                    child: Text(
                      'RESGATAR • ${item['pontos']} PTS',
                      style: const TextStyle(fontSize: 8, fontWeight: FontWeight.black),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// ─── TAB 4: PERFIL E CONFIGURAÇÕES ─────────────────────────────────────

class ProfileTab extends StatefulWidget {
  final VoidCallback onLogout;

  const ProfileTab({super.key, required this.onLogout});

  @override
  State<ProfileTab> createState() => _ProfileTabState();
}

class _ProfileTabState extends State<ProfileTab> {
  // Parâmetros locais de switches
  bool _swNotif = true;
  bool _swLocation = true;
  bool _swBiometry = false;

  @override
  Widget build(BuildContext context) {
    final points = AuthSession.currentUser?['pontos'] as int? ?? 0;
    final level = (points / 150).floor() + 1;

    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: Column(
        children: [
          // Title
          Center(
            child: Column(
              children: [
                Text(
                  'Seu Perfil',
                  style: GoogleFonts.outfit(
                    fontSize: 22,
                    fontWeight: FontWeight.black,
                    color: Colors.white,
                  ),
                ),
                Text(
                  'CONFIGURAÇÕES E CONQUISTAS',
                  style: GoogleFonts.inter(
                    fontSize: 10,
                    fontWeight: FontWeight.w900,
                    color: const Color(0xFF64748B),
                    letterSpacing: 1,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),

          // Card do Perfil
          Container(
            padding: const EdgeInsets.all(24),
            width: double.infinity,
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.02),
              borderRadius: BorderRadius.circular(32),
              border: Border.all(
                color: Colors.white.withOpacity(0.04),
              ),
            ),
            child: Column(
              children: [
                // Avatar e Nível
                Stack(
                  alignment: Alignment.bottomCenter,
                  children: [
                    Container(
                      width: 96,
                      height: 96,
                      margin: const EdgeInsets.only(bottom: 10),
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: const Color(0xFF2563EB).withOpacity(0.3),
                          width: 4,
                        ),
                        image: const DecorationImage(
                          image: NetworkImage(
                              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150'),
                          fit: BoxFit.cover,
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFF2563EB),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        'NÍVEL $level',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 8,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 0.5,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Text(
                  AuthSession.currentUser?['name'] ?? 'Caio Machado',
                  style: GoogleFonts.outfit(
                    fontSize: 18,
                    fontWeight: FontWeight.black,
                    color: Colors.white,
                  ),
                ),
                Text(
                  AuthSession.currentUser?['email'] ?? 'caio.machado@email.com',
                  style: const TextStyle(
                    color: Color(0xFF64748B),
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 24),

                // Conquistas Horizontais
                const Divider(height: 1, color: Colors.white12),
                const SizedBox(height: 16),
                const Align(
                  alignment: Alignment.centerLeft,
                  child: Text(
                    'MEDALHAS DE CIDADANIA',
                    style: TextStyle(
                      fontSize: 8,
                      fontWeight: FontWeight.w900,
                      color: Color(0xFF64748B),
                      letterSpacing: 1,
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  height: 38,
                  child: ListView(
                    scrollDirection: Axis.horizontal,
                    children: [
                      _badge('🏅 Fiscal do Bairro', Colors.amber),
                      _badge('🌿 Eco-Guardião', Colors.emerald),
                      _badge('🎯 Caçador de Buracos', Colors.indigoAccent),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),

          // Configurações do Dispositivo Switches
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.02),
              borderRadius: BorderRadius.circular(32),
              border: Border.all(color: Colors.white.withOpacity(0.04)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'PARÂMETROS DO DISPOSITIVO',
                  style: TextStyle(
                    fontSize: 8,
                    fontWeight: FontWeight.w900,
                    color: Color(0xFF64748B),
                    letterSpacing: 1,
                  ),
                ),
                const SizedBox(height: 16),
                _switchItem(
                  'Notificações Push',
                  'Alertas de alteração de chamados',
                  _swNotif,
                  (val) => setState(() => _swNotif = val),
                ),
                const SizedBox(height: 16),
                _switchItem(
                  'Localização em Background',
                  'Rastrear localização do reporte no mapa',
                  _swLocation,
                  (val) => setState(() => _swLocation = val),
                ),
                const SizedBox(height: 16),
                _switchItem(
                  'Acesso Biométrico',
                  'Desbloquear com FaceID ou Impressão',
                  _swBiometry,
                  (val) => setState(() => _swBiometry = val),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),

          // Logout Button
          SizedBox(
            width: double.infinity,
            height: 52,
            child: OutlinedButton(
              onPressed: widget.onLogout,
              style: OutlinedButton.styleFrom(
                side: const BorderSide(color: Colors.redAccent, width: 1.5),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
              child: const Text(
                'SAIR DA CONTA',
                style: TextStyle(
                  color: Colors.redAccent,
                  fontWeight: FontWeight.black,
                  fontSize: 12,
                  letterSpacing: 1,
                ),
              ),
            ),
          ),
          const SizedBox(height: 40),
        ],
      ),
    );
  }

  Widget _badge(String label, Color color) {
    return Container(
      margin: const EdgeInsets.only(right: 8),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
      decoration: BoxDecoration(
        color: color.withOpacity(0.08),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: color.withOpacity(0.2)),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: color,
          fontSize: 11,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }

  Widget _switchItem(
      String title, String desc, bool val, Function(bool) onChanged) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.between,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                  fontSize: 13,
                ),
              ),
              Text(
                desc,
                style: const TextStyle(
                  color: Color(0xFF64748B),
                  fontSize: 10,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
        ),
        Switch(
          value: val,
          onChanged: onChanged,
          activeColor: const Color(0xFF2563EB),
          activeTrackColor: const Color(0xFF2563EB).withOpacity(0.3),
          inactiveThumbColor: Colors.white70,
          inactiveTrackColor: Colors.white12,
        ),
      ],
    );
  }
}

// ─── UTILITIES ────────────────────────────────────────────────────────

class MathUtility {
  static String generateCode() {
    final chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return List.generate(
        6, (index) => chars[DateTime.now().microsecondsSinceEpoch % chars.length]).join();
  }
}
