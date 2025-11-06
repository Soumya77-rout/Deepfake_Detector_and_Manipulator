import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useMutation } from '@tanstack/react-query';
import { Sparkles, Upload, ImageIcon } from 'lucide-react-native';

type ImageEditResponse = {
  image: {
    base64Data: string;
    mimeType: string;
    aspectRatio: string;
  };
};

export default function GenerateTab() {
  const { isDark } = useTheme();
  const theme = isDark ? colors.dark : colors.light;
  const [prompt, setPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [sourceImageBase64, setSourceImageBase64] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const pickImage = async () => {
    if (Platform.OS === 'web') {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Permission to access media library is required!');
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setSourceImage(result.assets[0].uri);
      if (result.assets[0].base64) {
        setSourceImageBase64(result.assets[0].base64);
      }
      setGeneratedImage(null);
    }
  };

  const generateMutation = useMutation({
    mutationFn: async ({ promptText, base64Image }: { promptText: string; base64Image: string }) => {
      const response = await fetch('https://toolkit.rork.com/images/edit/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: promptText,
          images: [{ type: 'image', image: base64Image }],
          aspectRatio: '1:1',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate deepfake');
      }

      const data: ImageEditResponse = await response.json();
      return `data:${data.image.mimeType};base64,${data.image.base64Data}`;
    },
    onSuccess: (imageUri) => {
      setGeneratedImage(imageUri);
    },
    onError: (error) => {
      console.log('Error generating deepfake:', error);
      Alert.alert('Error', 'Failed to generate deepfake. Please try again.');
    },
  });

  const handleGenerate = () => {
    if (prompt.trim() && sourceImageBase64) {
      generateMutation.mutate({ promptText: prompt, base64Image: sourceImageBase64 });
    }
  };

  return (
    <View style={styles.container}>
      <GradientBackground />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <Sparkles size={32} color={theme.tint} strokeWidth={2} />
              <Text style={[styles.title, { color: theme.text }]}>
                Generate Deepfake
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                Upload an image and transform it with AI
              </Text>
            </View>

            <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
              <Text style={[styles.label, { color: theme.text }]}>
                Step 1: Upload Source Image
              </Text>
              {!sourceImage ? (
                <TouchableOpacity
                  style={[styles.uploadArea, { borderColor: theme.border }]}
                  onPress={pickImage}
                >
                  <Upload size={48} color={theme.tint} strokeWidth={1.5} />
                  <Text style={[styles.uploadText, { color: theme.text }]}>
                    Tap to select image
                  </Text>
                  <Text style={[styles.uploadSubtext, { color: theme.textSecondary }]}>
                    Choose an image to transform
                  </Text>
                </TouchableOpacity>
              ) : (
                <View>
                  <Image
                    source={{ uri: sourceImage }}
                    style={styles.sourceImage}
                    contentFit="cover"
                  />
                  <TouchableOpacity
                    style={[styles.changeImageButton, { borderColor: theme.border }]}
                    onPress={pickImage}
                  >
                    <ImageIcon size={16} color={theme.text} />
                    <Text style={[styles.changeImageText, { color: theme.text }]}>
                      Change Image
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {sourceImage && (
              <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Step 2: Describe the transformation
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: isDark ? '#27272a' : '#f3f4f6',
                      color: theme.text,
                      borderColor: theme.border,
                    },
                  ]}
                  placeholder="E.g., 'Make this person look older', 'Change the background to a beach', 'Add sunglasses'..."
                  placeholderTextColor={theme.textSecondary}
                  value={prompt}
                  onChangeText={setPrompt}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />

                <TouchableOpacity
                  style={[
                    styles.button,
                    {
                      backgroundColor: theme.tint,
                      opacity: !prompt.trim() || generateMutation.isPending ? 0.5 : 1,
                    },
                  ]}
                  onPress={handleGenerate}
                  disabled={!prompt.trim() || generateMutation.isPending}
                >
                  {generateMutation.isPending ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <>
                      <Sparkles size={20} color="#ffffff" />
                      <Text style={styles.buttonText}>Generate Deepfake</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {generateMutation.isPending && (
              <View style={[styles.loadingCard, { backgroundColor: theme.cardBackground }]}>
                <ActivityIndicator size="large" color={theme.tint} />
                <Text style={[styles.loadingText, { color: theme.text }]}>
                  Creating your deepfake...
                </Text>
                <Text style={[styles.loadingSubtext, { color: theme.textSecondary }]}>
                  This may take a few moments
                </Text>
              </View>
            )}

            {generatedImage && !generateMutation.isPending && (
              <View style={[styles.resultCard, { backgroundColor: theme.cardBackground }]}>
                <Text style={[styles.resultTitle, { color: theme.text }]}>
                  Generated Deepfake
                </Text>
                <View style={styles.comparisonContainer}>
                  <View style={styles.comparisonItem}>
                    <Text style={[styles.comparisonLabel, { color: theme.textSecondary }]}>
                      Original
                    </Text>
                    {sourceImage && (
                      <Image
                        source={{ uri: sourceImage }}
                        style={styles.comparisonImage}
                        contentFit="cover"
                      />
                    )}
                  </View>
                  <View style={styles.comparisonItem}>
                    <Text style={[styles.comparisonLabel, { color: theme.textSecondary }]}>
                      Deepfake
                    </Text>
                    <Image
                      source={{ uri: generatedImage }}
                      style={styles.comparisonImage}
                      contentFit="cover"
                    />
                  </View>
                </View>
                <View style={[styles.promptContainer, { backgroundColor: isDark ? '#27272a' : '#f3f4f6' }]}>
                  <Text style={[styles.promptLabel, { color: theme.text }]}>
                    Transformation:
                  </Text>
                  <Text style={[styles.promptText, { color: theme.textSecondary }]}>
                    {prompt}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 12,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    minHeight: 100,
    borderWidth: 1,
    marginBottom: 16,
  },
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingCard: {
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
    fontWeight: '600',
  },
  loadingSubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  uploadArea: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  uploadSubtext: {
    fontSize: 14,
    marginTop: 4,
  },
  sourceImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    marginBottom: 12,
  },
  changeImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1.5,
    gap: 8,
  },
  changeImageText: {
    fontSize: 14,
    fontWeight: '600',
  },
  resultCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  comparisonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  comparisonItem: {
    flex: 1,
  },
  comparisonLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  comparisonImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
  },
  promptContainer: {
    borderRadius: 12,
    padding: 16,
  },
  promptLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  promptText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
