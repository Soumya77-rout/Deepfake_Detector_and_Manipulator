import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useMutation } from '@tanstack/react-query';
import { Shield, Upload, CheckCircle, AlertTriangle } from 'lucide-react-native';
import { generateText } from '@rork/toolkit-sdk';

type AnalysisResult = {
  isAuthentic: boolean;
  confidence: number;
  analysis: string;
  warnings: string[];
};

export default function DetectTab() {
  const { isDark } = useTheme();
  const theme = isDark ? colors.dark : colors.light;
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);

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
      setSelectedImage(result.assets[0].uri);
      if (result.assets[0].base64) {
        setSelectedImageBase64(result.assets[0].base64);
      }
      setResult(null);
    }
  };

  const analyzeMutation = useMutation({
    mutationFn: async (base64Image: string) => {
      const analysisPrompt = await generateText({
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this image for signs of AI generation or manipulation. Look for: unnatural textures, inconsistent lighting, anatomical irregularities, background artifacts, unnatural patterns, and other signs of deepfake or AI generation. Provide: 1) A confidence score (0-100) where 0 is definitely fake and 100 is definitely authentic. 2) A brief analysis (2-3 sentences). 3) A list of specific warnings or concerns found (or "None" if image appears authentic). Format your response as JSON with fields: confidence (number), analysis (string), warnings (array of strings).',
              },
              {
                type: 'image',
                image: base64Image,
              },
            ],
          },
        ],
      });

      console.log('Analysis response:', analysisPrompt);

      const jsonMatch = analysisPrompt.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to parse analysis');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      return {
        isAuthentic: parsed.confidence > 70,
        confidence: parsed.confidence,
        analysis: parsed.analysis,
        warnings: parsed.warnings || [],
      };
    },
    onSuccess: (data) => {
      setResult(data);
    },
    onError: (error) => {
      console.log('Error analyzing image:', error);
      Alert.alert('Error', 'Failed to analyze image. Please try again.');
    },
  });

  const handleAnalyze = () => {
    if (selectedImageBase64) {
      console.log('Starting analysis...');
      analyzeMutation.mutate(selectedImageBase64);
    } else {
      Alert.alert('Error', 'Image data not available. Please select an image again.');
    }
  };

  return (
    <View style={styles.container}>
      <GradientBackground />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Shield size={32} color={theme.tint} strokeWidth={2} />
            <Text style={[styles.title, { color: theme.text }]}>
              Detect Deepfake
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Analyze images for signs of AI manipulation
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
            {!selectedImage ? (
              <TouchableOpacity
                style={[styles.uploadArea, { borderColor: theme.border }]}
                onPress={pickImage}
              >
                <Upload size={48} color={theme.tint} strokeWidth={1.5} />
                <Text style={[styles.uploadText, { color: theme.text }]}>
                  Tap to select image
                </Text>
                <Text style={[styles.uploadSubtext, { color: theme.textSecondary }]}>
                  Choose an image to analyze
                </Text>
              </TouchableOpacity>
            ) : (
              <View>
                <Image
                  source={{ uri: selectedImage }}
                  style={styles.selectedImage}
                  contentFit="cover"
                />
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[
                      styles.secondaryButton,
                      { borderColor: theme.border },
                    ]}
                    onPress={pickImage}
                  >
                    <Text style={[styles.secondaryButtonText, { color: theme.text }]}>
                      Change Image
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      {
                        backgroundColor: theme.tint,
                        opacity: analyzeMutation.isPending ? 0.5 : 1,
                      },
                    ]}
                    onPress={handleAnalyze}
                    disabled={analyzeMutation.isPending}
                  >
                    {analyzeMutation.isPending ? (
                      <ActivityIndicator color="#ffffff" size="small" />
                    ) : (
                      <Text style={styles.primaryButtonText}>Analyze</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {analyzeMutation.isPending && (
            <View style={[styles.loadingCard, { backgroundColor: theme.cardBackground }]}>
              <ActivityIndicator size="large" color={theme.tint} />
              <Text style={[styles.loadingText, { color: theme.text }]}>
                Analyzing image...
              </Text>
            </View>
          )}

          {result && !analyzeMutation.isPending && (
            <View style={[styles.resultCard, { backgroundColor: theme.cardBackground }]}>
              <View style={styles.resultHeader}>
                {result.isAuthentic ? (
                  <CheckCircle size={32} color={theme.success} strokeWidth={2} />
                ) : (
                  <AlertTriangle size={32} color={theme.warning} strokeWidth={2} />
                )}
                <Text style={[styles.resultTitle, { color: theme.text }]}>
                  {result.isAuthentic ? 'Likely Authentic' : 'Potentially Manipulated'}
                </Text>
              </View>

              <View style={[styles.confidenceBar, { backgroundColor: isDark ? '#27272a' : '#f3f4f6' }]}>
                <View
                  style={[
                    styles.confidenceFill,
                    {
                      width: `${result.confidence}%`,
                      backgroundColor: result.isAuthentic ? theme.success : theme.warning,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.confidenceText, { color: theme.textSecondary }]}>
                Confidence: {result.confidence}%
              </Text>

              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Analysis
                </Text>
                <Text style={[styles.analysisText, { color: theme.textSecondary }]}>
                  {result.analysis}
                </Text>
              </View>

              {result.warnings.length > 0 && result.warnings[0] !== 'None' && (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    Warnings
                  </Text>
                  {result.warnings.map((warning, index) => (
                    <View key={index} style={styles.warningItem}>
                      <Text style={[styles.warningBullet, { color: theme.warning }]}>
                        •
                      </Text>
                      <Text style={[styles.warningText, { color: theme.textSecondary }]}>
                        {warning}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  selectedImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  primaryButton: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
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
    fontSize: 15,
    marginTop: 16,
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
  resultHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 12,
  },
  confidenceBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 4,
  },
  confidenceText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  analysisText: {
    fontSize: 15,
    lineHeight: 22,
  },
  warningItem: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  warningBullet: {
    fontSize: 20,
    marginRight: 8,
    lineHeight: 22,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
  },
});
