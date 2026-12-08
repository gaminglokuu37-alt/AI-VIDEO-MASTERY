import 'package:flutter/material.dart';

class WorldPalette {
  final String label;
  final Color accent;
  final Color glow;

  const WorldPalette({
    required this.label,
    required this.accent,
    required this.glow,
  });
}

class WorldPalettes {
  static const Map<String, WorldPalette> byKey = {
    'video-script': WorldPalette(
      label: 'Cinema World',
      accent: Color(0xFFA78BFA),
      glow: Color(0x388B5CF6),
    ),
    'ad-script': WorldPalette(
      label: 'Commercial World',
      accent: Color(0xFFFBBF24),
      glow: Color(0x33F59E0B),
    ),
    'video-idea': WorldPalette(
      label: 'Ideation World',
      accent: Color(0xFF818CF8),
      glow: Color(0x386366F1),
    ),
    'video-prompt': WorldPalette(
      label: 'Veo Motion World',
      accent: Color(0xFF38BDF8),
      glow: Color(0x380EA5E9),
    ),
    'image-prompt': WorldPalette(
      label: 'Keyframe World',
      accent: Color(0xFFFB7185),
      glow: Color(0x33F43F5E),
    ),
    'content-calendar': WorldPalette(
      label: 'Calendar World',
      accent: Color(0xFF34D399),
      glow: Color(0x3310B981),
    ),
  };

  static final List<WorldPalette> _pool = byKey.values.toList();

  static WorldPalette forKey(String key) {
    if (byKey.containsKey(key)) return byKey[key]!;
    final hash = key.codeUnits.fold<int>(0, (acc, c) => (acc * 31 + c) & 0x7fffffff);
    return _pool[hash % _pool.length];
  }
}
