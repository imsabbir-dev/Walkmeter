import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import 'tracking_provider.dart';
import 'db_helper.dart';
import 'package:intl/intl.dart';

void main() {
  runApp(
    ChangeNotifierProvider(
      create: (_) => TrackingProvider(),
      child: const WalkMeterApp(),
    ),
  );
}

class WalkMeterApp extends StatelessWidget {
  const WalkMeterApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'WalkMeter Offline',
      theme: ThemeData(
        brightness: Brightness.dark,
        primaryColor: Colors.greenAccent,
        useMaterial3: true,
        textTheme: GoogleFonts.interTextTheme(ThemeData.dark().textTheme),
      ),
      home: const MainScreen(),
    );
  }
}

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final tracking = context.watch<TrackingProvider>();

    return Scaffold(
      backgroundColor: const Color(0xFF050505),
      body: IndexedStack(
        index: _currentIndex,
        children: const [
          DashboardView(),
          HistoryView(),
          SettingsView(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.dashboard), label: 'Dash'),
          NavigationDestination(icon: Icon(Icons.history), label: 'History'),
          NavigationDestination(icon: Icon(Icons.settings), label: 'Settings'),
        ],
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerFloat,
      floatingActionButton: _currentIndex == 0 ? FloatingActionButton.large(
        onPressed: tracking.toggleTracking,
        backgroundColor: tracking.isActive ? Colors.red : Colors.greenAccent,
        child: Icon(tracking.isActive ? Icons.stop : Icons.play_arrow, size: 40, color: Colors.black),
      ) : null,
    );
  }
}

class DashboardView extends StatelessWidget {
  const DashboardView({super.key});

  String _formatDuration(int seconds) {
    final h = seconds ~/ 3600;
    final m = (seconds % 3600) ~/ 60;
    final s = seconds % 60;
    return "${h.toString().padLeft(2, '0')}:${m.toString().padLeft(2, '0')}:${s.toString().padLeft(2, '0')}";
  }

  @override
  Widget build(BuildContext context) {
    final t = context.watch<TrackingProvider>();
    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        children: [
          const SizedBox(height: 60),
          Text("DISTANCE", style: GoogleFonts.inter(letterSpacing: 4, color: Colors.grey, fontWeight: FontWeight.bold)),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Text((t.distance / 1000).toStringAsFixed(2), style: GoogleFonts.inter(fontSize: 80, fontWeight: FontWeight.w900)),
              const SizedBox(width: 8),
              const Text("KM", style: TextStyle(fontSize: 20, color: Colors.grey, fontWeight: FontWeight.bold)),
            ],
          ),
          const SizedBox(height: 40),
          GridView.count(
            shrinkWrap: true,
            crossAxisCount: 2,
            mainAxisSpacing: 16,
            crossAxisSpacing: 16,
            children: [
              _StatCard(label: "TIME", value: _formatDuration(t.duration), icon: Icons.timer),
              _StatCard(label: "STEPS", value: t.steps.toString(), icon: Icons.directions_walk),
              _StatCard(label: "SPEED", value: "${(t.speed * 3.6).toStringAsFixed(1)} km/h", icon: Icons.bolt),
              _StatCard(
                label: "GPS SIGNAL", 
                value: t.accuracy == 0 ? "Searching" : (t.accuracy < 8 ? "Excellent" : (t.accuracy < 20 ? "Good" : "Weak")), 
                icon: Icons.gps_fixed,
                valueColor: t.accuracy == 0 ? Colors.grey : (t.accuracy < 8 ? Colors.greenAccent : (t.accuracy < 20 ? Colors.yellowAccent : Colors.redAccent)),
              ),
            ],
          )
        ],
      ),
    );
  }
}

class HistoryView extends StatelessWidget {
  const HistoryView({super.key});

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<Session>>(
      future: DatabaseHelper().getSessions(),
      builder: (context, snapshot) {
        if (!snapshot.hasData) return const Center(child: CircularProgressIndicator());
        final sessions = snapshot.data!;
        return ListView.builder(
          itemCount: sessions.length,
          padding: const EdgeInsets.all(16),
          itemBuilder: (context, idx) {
            final s = sessions[idx];
            return Card(
              color: Colors.white.withOpacity(0.05),
              margin: const EdgeInsets.only(bottom: 12),
              child: ListTile(
                title: Text("${(s.distance / 1000).toStringAsFixed(2)} km", style: const TextStyle(fontWeight: FontWeight.bold)),
                subtitle: Text(DateFormat('MMM dd, yyyy').format(DateTime.fromMillisecondsSinceEpoch(s.startTime))),
                trailing: Text("${s.steps} steps", style: const TextStyle(color: Colors.greenAccent)),
              ),
            );
          },
        );
      },
    );
  }
}

class SettingsView extends StatelessWidget {
  const SettingsView({super.key});

  @override
  Widget build(BuildContext context) {
    return const Padding(
      padding: EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(height: 60),
          Text("Settings", style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
          SizedBox(height: 20),
          ListTile(leading: Icon(Icons.volume_up), title: Text("Voice Feedback"), trailing: Switch(value: true, onChanged: null)),
          ListTile(leading: Icon(Icons.dark_mode), title: Text("Dark Theme"), trailing: Switch(value: true, onChanged: null)),
          ListTile(leading: Icon(Icons.straighten), title: Text("Stride Calibration"), subtitle: Text("0.78 meters")),
        ],
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String label, value;
  final IconData icon;
  final Color? valueColor;
  const _StatCard({required this.label, required this.value, required this.icon, this.valueColor});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: Colors.white.withOpacity(0.05), borderRadius: BorderRadius.circular(24)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: Colors.grey, size: 20),
          const Spacer(),
          Text(label, style: const TextStyle(fontSize: 10, letterSpacing: 1, color: Colors.grey)),
          Text(value, style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: valueColor ?? Colors.white)),
        ],
      ),
    );
  }
}
