import 'dart:async';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';
import 'package:sensors_plus/sensors_plus.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'db_helper.dart';

class TrackingProvider with ChangeNotifier {
  bool _isActive = false;
  double _distance = 0.0;
  int _steps = 0;
  int _duration = 0;
  double _speed = 0.0;
  double _accuracy = 0.0;
  bool _pedometerOnly = false;
  double _strideLength = 0.78;
  
  bool get isActive => _isActive;
  double get distance => _distance;
  int get steps => _steps;
  int get duration => _duration;
  double get speed => _speed;
  double get accuracy => _accuracy;
  bool get pedometerOnly => _pedometerOnly;

  void setPedometerOnly(bool value) {
    _pedometerOnly = value;
    notifyListeners();
  }

  void setStrideLength(double value) {
    _strideLength = value;
    notifyListeners();
  }

  StreamSubscription<Position>? _positionStream;
  StreamSubscription<AccelerometerEvent>? _sensorStream;
  Timer? _timer;
  DateTime? _startTime;
  Position? _lastPosition;
  
  final FlutterTts _tts = FlutterTts();
  final DatabaseHelper _db = DatabaseHelper();

  void toggleTracking() async {
    if (_isActive) {
      _stop();
    } else {
      _start();
    }
  }

  void _start() async {
    if (!_pedometerOnly) {
      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }
    }

    _isActive = true;
    _distance = 0;
    _steps = 0;
    _duration = 0;
    _startTime = DateTime.now();
    notifyListeners();

    // GPS Tracking
    if (!_pedometerOnly) {
      _positionStream = Geolocator.getPositionStream(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
          distanceFilter: 2,
        ),
      ).listen((Position position) {
        if (_lastPosition != null && position.accuracy < 25) {
          double dist = Geolocator.distanceBetween(
            _lastPosition!.latitude, _lastPosition!.longitude,
            position.latitude, position.longitude
          );
          _distance += dist;
          
          if (_distance ~/ 1000 > (_distance - dist) ~/ 1000) {
            _tts.speak("${(_distance ~/ 1000)} kilometers completed.");
          }
        }
        _lastPosition = position;
        _speed = position.speed;
        _accuracy = position.accuracy;
        notifyListeners();
      });
    }

    // Step Counting
    double lastMag = 0;
    _sensorStream = accelerometerEvents.listen((AccelerometerEvent event) {
      double mag = sqrt(event.x * event.x + event.y * event.y + event.z * event.z);
      if (mag - lastMag > 2.5) { 
        _steps++;
        if (_pedometerOnly) {
          _distance = _steps * _strideLength;
        }
        notifyListeners();
      }
      lastMag = mag;
    });

    // Timer
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      _duration++;
      notifyListeners();
    });
  }

  void _stop() async {
    _isActive = false;
    _positionStream?.cancel();
    _sensorStream?.cancel();
    _timer?.cancel();

    // Save to DB
    await _db.insertSession(Session(
      startTime: _startTime!.millisecondsSinceEpoch,
      endTime: DateTime.now().millisecondsSinceEpoch,
      distance: _distance,
      steps: _steps,
      avgSpeed: _duration > 0 ? _distance / _duration : 0,
      calories: (_distance * 0.05).toInt(),
    ));

    _lastPosition = null;
    notifyListeners();
  }
}
