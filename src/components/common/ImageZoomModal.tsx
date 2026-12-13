import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Modal,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radii } from '../../theme/theme';

interface ImageZoomModalProps {
  visible: boolean;
  image: ImageSourcePropType;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 3.5;
const STEP = 0.5;

export default function ImageZoomModal({
  visible,
  image,
  title,
  subtitle,
  onClose,
}: ImageZoomModalProps) {
  const [scale, setScale] = useState(1);
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const lastOffset = useRef({ x: 0, y: 0 });
  const scaleRef = useRef(1);
  scaleRef.current = scale;

  useEffect(() => {
    if (visible) {
      resetZoom();
    }
  }, [visible, image]);

  function resetZoom() {
    setScale(1);
    lastOffset.current = { x: 0, y: 0 };
    pan.setValue({ x: 0, y: 0 });
  }

  function zoomIn() {
    setScale((prev) => Math.min(MAX_SCALE, Number((prev + STEP).toFixed(1))));
  }

  function zoomOut() {
    setScale((prev) => {
      const next = Math.max(MIN_SCALE, Number((prev - STEP).toFixed(1)));
      if (next === 1) {
        lastOffset.current = { x: 0, y: 0 };
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      }
      return next;
    });
  }

  function toggleTapZoom() {
    if (scale > 1) {
      resetZoom();
    } else {
      setScale(2);
    }
  }

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        scaleRef.current > 1 && (Math.abs(gesture.dx) > 4 || Math.abs(gesture.dy) > 4),
      onPanResponderGrant: () => {
        pan.setOffset(lastOffset.current);
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gesture) => {
        lastOffset.current = {
          x: lastOffset.current.x + gesture.dx,
          y: lastOffset.current.y + gesture.dy,
        };
        pan.flattenOffset();
      },
    }),
  ).current;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.backdrop} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <View style={styles.titleBlock}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={8}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.stage} {...panResponder.panHandlers}>
          <TouchableOpacity activeOpacity={1} onPress={toggleTapZoom} style={styles.stageCard}>
            <Animated.View
              style={[
                styles.imageWrap,
                {
                  transform: [
                    { translateX: pan.x },
                    { translateY: pan.y },
                    { scale },
                  ],
                },
              ]}
            >
              <Image source={image} style={styles.image} resizeMode="contain" />
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.controlsBar}>
          <TouchableOpacity
            onPress={zoomOut}
            disabled={scale <= MIN_SCALE}
            style={[styles.ctrlBtn, scale <= MIN_SCALE && styles.ctrlBtnDisabled]}
          >
            <Text style={styles.ctrlGlyph}>−</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={resetZoom} style={styles.scalePill}>
            <Text style={styles.scaleText}>{scale.toFixed(1)}x</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={zoomIn}
            disabled={scale >= MAX_SCALE}
            style={[styles.ctrlBtn, scale >= MAX_SCALE && styles.ctrlBtnDisabled]}
          >
            <Text style={styles.ctrlGlyph}>+</Text>
          </TouchableOpacity>

          {scale > 1 ? (
            <TouchableOpacity onPress={resetZoom} style={styles.resetBtn}>
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 17, 20, 0.95)',
  },
  topBar: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleBlock: { flex: 1, paddingRight: 12 },
  title: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  subtitle: { color: '#D1D5DB', fontSize: 12, marginTop: 2 },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  stage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    overflow: 'hidden',
  },
  stageCard: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imageWrap: {
    width: '86%',
    height: '86%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  ctrlBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctrlBtnDisabled: {
    opacity: 0.4,
  },
  ctrlGlyph: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 26,
  },
  scalePill: {
    minWidth: 64,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  scaleText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  resetBtn: {
    height: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  resetText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
