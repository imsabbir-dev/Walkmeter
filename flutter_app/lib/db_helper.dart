import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';

class Session {
  final int? id;
  final int startTime;
  final int? endTime;
  final double distance;
  final int steps;
  final double avgSpeed;
  final int calories;

  Session({
    this.id,
    required this.startTime,
    this.endTime,
    required this.distance,
    required this.steps,
    required this.avgSpeed,
    required this.calories,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'start_time': startTime,
      'end_time': endTime,
      'distance': distance,
      'steps': steps,
      'avg_speed': avgSpeed,
      'calories': calories,
    };
  }

  factory Session.fromMap(Map<String, dynamic> map) {
    return Session(
      id: map['id'],
      startTime: map['start_time'],
      endTime: map['end_time'],
      distance: map['distance'],
      steps: map['steps'],
      avgSpeed: map['avg_speed'],
      calories: map['calories'],
    );
  }
}

class DatabaseHelper {
  static final DatabaseHelper _instance = DatabaseHelper._internal();
  factory DatabaseHelper() => _instance;
  DatabaseHelper._internal();

  static Database? _database;

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDatabase();
    return _database!;
  }

  Future<Database> _initDatabase() async {
    String path = join(await getDatabasesPath(), 'walkmeter.db');
    return await openDatabase(
      path,
      version: 1,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE sessions(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            start_time INTEGER,
            end_time INTEGER,
            distance REAL,
            steps INTEGER,
            avg_speed REAL,
            calories INTEGER
          )
        ''');
      },
    );
  }

  Future<int> insertSession(Session session) async {
    final db = await database;
    return await db.insert('sessions', session.toMap());
  }

  Future<List<Session>> getSessions() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('sessions', orderBy: 'start_time DESC');
    return List.generate(maps.length, (i) => Session.fromMap(maps[i]));
  }
}
