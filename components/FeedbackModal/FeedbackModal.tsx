import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

const FEEDBACK_TAGS = [
  'Pontualidade',
  'Cuidado com a carga',
  'Comunicação',
  'Cordialidade',
  'Rota eficiente',
];

type FeedbackModalProps = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { rating: number; tags: string[]; comment: string }) => Promise<void>;
  submitting?: boolean;
};

export function FeedbackModal({
  visible,
  onClose,
  onSubmit,
  submitting = false,
}: FeedbackModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState<string>('');

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleConfirm = async () => {
    await onSubmit({ rating, tags: selectedTags, comment });
    setSelectedTags([]);
    setComment('');
    setRating(5);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Avaliar Entrega</Text>
            <TouchableOpacity onPress={onClose} disabled={submitting}>
              <FontAwesome5 name="times" size={18} color="#A0AEC0" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>Como foi sua experiência com esta entrega?</Text>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => setRating(star)}
                style={styles.starButton}
                disabled={submitting}
              >
                <FontAwesome5
                  name="star"
                  solid={star <= rating}
                  size={28}
                  color={star <= rating ? '#FBBF24' : '#4A5568'}
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>O que se destacou?</Text>
          <View style={styles.tagsContainer}>
            {FEEDBACK_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  disabled={submitting}
                  style={[styles.tagChip, active && styles.tagChipActive]}
                >
                  <Text style={[styles.tagText, active && styles.tagTextActive]}>{tag}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Comentário (opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Conte mais sobre a entrega..."
            placeholderTextColor="#718096"
            multiline
            numberOfLines={3}
            value={comment}
            onChangeText={setComment}
            editable={!submitting}
          />

          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleConfirm}
            disabled={submitting}
          >
            <Text style={styles.submitText}>
              {submitting ? 'Enviando...' : 'Enviar Avaliação'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#1A202C',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: '#A0AEC0',
    fontSize: 14,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  starButton: {
    padding: 4,
  },
  sectionLabel: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    backgroundColor: '#2D3748',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#4A5568',
  },
  tagChipActive: {
    backgroundColor: '#065F46',
    borderColor: '#34D399',
  },
  tagText: {
    color: '#CBD5E0',
    fontSize: 12,
  },
  tagTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#2D3748',
    color: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    minHeight: 76,
    textAlignVertical: 'top',
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: '#34D399',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '700',
  },
});
