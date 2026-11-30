import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  Appbar,
  Button,
  Card,
  Chip,
  Dialog,
  HelperText,
  Icon,
  IconButton,
  Modal as PaperModal,
  Portal,
  Snackbar,
  Surface,
  Text,
  TextInput,
  TouchableRipple,
  useTheme,
} from 'react-native-paper';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Camera, CameraView } from 'expo-camera';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { useOcorrencias } from '../context/OcorrenciaContext';
import { useAppTheme } from '../context/ThemeContext';
import { CATEGORIAS_META, CRITICIDADE_META } from '../services/mockData';
import {
  getCriticidadeColors,
  radius,
  spacing,
} from '../styles/theme';
import {
  CategoriaOcorrencia,
  CriticidadeNivel,
  MainTabParamList,
  Ocorrencia,
} from '../types';

type Props = BottomTabScreenProps<MainTabParamList, 'CreateOcorrencia'>;

/**
 * Primeiras 6 categorias exibidas no grid 3 colunas x 2 linhas.
 * A 7ª categoria ('OUTROS') é renderizada na 3ª linha ocupando 100% da largura.
 */
const GRID_3X2_CATEGORIAS: Exclude<CategoriaOcorrencia, 'OUTROS'>[] = [
  'ASFALTO_BURACO',
  'ILUMINACAO_PUBLICA',
  'DRENAGEM_BUEIRO',
  'DESCARTE_LIXO',
  'SINALIZACAO_VIARIA',
  'QUEDA_ARVORE',
];

const SAMPLE_PHOTOS: Record<CategoriaOcorrencia, string> = {
  ASFALTO_BURACO:
    'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
  ILUMINACAO_PUBLICA:
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80',
  DRENAGEM_BUEIRO:
    'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=800&q=80',
  DESCARTE_LIXO:
    'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
  SINALIZACAO_VIARIA:
    'https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=800&q=80',
  QUEDA_ARVORE:
    'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80',
  OUTROS:
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
};

export const CreateOcorrenciaScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { isDarkMode, toggleTheme } = useAppTheme();
  const { isGuest, guestData, clearGuestSession, signOut } = useAuth();
  const { criarOcorrencia } = useOcorrencias();

  const guestNome =
    route?.params?.nomeCompleto || guestData?.nomeCompleto || '';
  const guestTelefone =
    route?.params?.telefone || guestData?.telefone || '';
  const isGuestFlow = Boolean(
    isGuest || route?.params?.isGuest || (guestNome && guestTelefone)
  );

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] =
    useState<CategoriaOcorrencia>('ASFALTO_BURACO');
  const [categoriaOutrosTexto, setCategoriaOutrosTexto] = useState('');
  const [criticidade, setCriticidade] = useState<CriticidadeNivel>('CRITICA');
  const [enderecoReferencia, setEnderecoReferencia] = useState(
    'Av. Paulista, 1106 - Bela Vista, São Paulo - SP'
  );
  const [latitude, setLatitude] = useState<number>(-23.56412);
  const [longitude, setLongitude] = useState<number>(-46.65239);
  const [fotoUri, setFotoUri] = useState<string>('');
  const [loadingGps, setLoadingGps] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [outrosError, setOutrosError] = useState('');
  const [tituloError, setTituloError] = useState('');
  const [descricaoError, setDescricaoError] = useState('');
  const [enderecoError, setEnderecoError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successBanner, setSuccessBanner] = useState('');
  const [guestConfirmedOcorrencia, setGuestConfirmedOcorrencia] =
    useState<Ocorrencia | null>(null);

  // Estados de Permissão Explícita da Câmera (Dialog + Snackbar MD3)
  const [cameraPermissionGranted, setCameraPermissionGranted] =
    useState<boolean>(false);
  const [cameraPermissionDialogVisible, setCameraPermissionDialogVisible] =
    useState<boolean>(false);
  const [cameraPermissionSnackbarVisible, setCameraPermissionSnackbarVisible] =
    useState<boolean>(false);

  const [cameraModalVisible, setCameraModalVisible] = useState(false);
  const cameraRef = useRef<CameraView | null>(null);

  const handleSelectCategoria = (cat: CategoriaOcorrencia) => {
    setCategoria(cat);
    setCriticidade(CATEGORIAS_META[cat].defaultCriticidade);
    if (cat !== 'OUTROS') {
      setOutrosError('');
    }
  };

  const handleOpenDeviceSettings = useCallback(async () => {
    setCameraPermissionDialogVisible(false);
    setCameraPermissionSnackbarVisible(false);
    try {
      await Linking.openSettings();
    } catch {
      Alert.alert(
        'Configurações do Dispositivo',
        'Abra as Configurações do seu aparelho > Aplicativos > Fix-It > Permissões e habilite o acesso à Câmera.'
      );
    }
  }, []);

  /**
   * Verifica e solicita explicitamente a permissão de uso da câmera antes de qualquer invocação.
   * Garante que a câmera nunca seja aberta sem o status 'granted' confirmado.
   */
  const verifyAndRequestCameraPermission =
    useCallback(async (): Promise<boolean> => {
      try {
        if (Platform.OS === 'android' && PermissionsAndroid?.PERMISSIONS?.CAMERA) {
          const hasAndroidPerm = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.CAMERA
          );
          if (!hasAndroidPerm) {
            const androidStatus = await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.CAMERA,
              {
                title: 'Permissão de Câmera Necessária',
                message:
                  'O Fix-It precisa de acesso à câmera para fotografar a ocorrência urbana e enviar a evidência visual para a triagem inteligente.',
                buttonPositive: 'Permitir',
                buttonNegative: 'Negar',
              }
            );
            if (androidStatus !== PermissionsAndroid.RESULTS.GRANTED) {
              setCameraPermissionGranted(false);
              setCameraPermissionDialogVisible(true);
              setCameraPermissionSnackbarVisible(true);
              return false;
            }
          }
        }

        const currentPickerPerm = await ImagePicker.getCameraPermissionsAsync();
        let finalPickerPerm = currentPickerPerm;

        if (currentPickerPerm.status !== 'granted' || !currentPickerPerm.granted) {
          finalPickerPerm = await ImagePicker.requestCameraPermissionsAsync();
        }

        const currentExpoCameraPerm = await Camera.getCameraPermissionsAsync();
        let finalExpoCameraPerm = currentExpoCameraPerm;

        if (
          currentExpoCameraPerm.status !== 'granted' ||
          !currentExpoCameraPerm.granted
        ) {
          finalExpoCameraPerm = await Camera.requestCameraPermissionsAsync();
        }

        const isGranted =
          (finalPickerPerm.status === 'granted' && finalPickerPerm.granted) ||
          (finalExpoCameraPerm.status === 'granted' &&
            finalExpoCameraPerm.granted);

        if (!isGranted) {
          setCameraPermissionGranted(false);
          setCameraPermissionDialogVisible(true);
          setCameraPermissionSnackbarVisible(true);
          return false;
        }

        setCameraPermissionGranted(true);
        return true;
      } catch {
        setCameraPermissionGranted(false);
        setCameraPermissionDialogVisible(true);
        setCameraPermissionSnackbarVisible(true);
        return false;
      }
    }, []);

  const handleCapturarGps = useCallback(async (isInitialMount = false) => {
    setLoadingGps(true);
    if (!isInitialMount) {
      setErrorMessage('');
    }

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permissão de Localização Negada',
          'O Fix-It precisa de acesso ao GPS para registrar a localização exata da anomalia viária. Habilite a permissão de localização nas configurações do seu dispositivo.'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLatitude(location.coords.latitude);
      setLongitude(location.coords.longitude);

      try {
        const reverse = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        if (reverse && reverse.length > 0) {
          const addr = reverse[0];
          const formatted = [
            addr.street,
            addr.streetNumber,
            addr.district || addr.subregion,
            addr.city,
          ]
            .filter(Boolean)
            .join(', ');
          if (formatted) {
            setEnderecoReferencia(formatted);
            setEnderecoError('');
          }
        }
      } catch {}
    } catch {
      if (!isInitialMount) {
        Alert.alert(
          'Aviso de GPS',
          'Não foi possível obter o sinal de satélite no momento. As coordenadas de contingência foram mantidas.'
        );
      }
    } finally {
      setLoadingGps(false);
    }
  }, []);

  useEffect(() => {
    handleCapturarGps(true);
  }, [handleCapturarGps]);

  const handleTirarFotoCamera = async () => {
    const granted = await verifyAndRequestCameraPermission();

    // Garante que a câmera NUNCA seja invocada sem o status 'granted' confirmado
    if (!granted) {
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.7,
        allowsEditing: true,
        base64: true,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setFotoUri(result.assets[0].uri);
      }
    } catch {
      // Somente abre o visor alternativo se a permissão 'granted' estiver confirmada
      if (granted) {
        setCameraModalVisible(true);
      }
    }
  };

  const handleCapturarPeloVisorExpoCamera = async () => {
    if (!cameraPermissionGranted) {
      setCameraModalVisible(false);
      setCameraPermissionDialogVisible(true);
      return;
    }

    try {
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.7,
        });
        if (photo?.uri) {
          setFotoUri(photo.uri);
          setCameraModalVisible(false);
          return;
        }
      }
      setFotoUri(SAMPLE_PHOTOS[categoria]);
      setCameraModalVisible(false);
    } catch {
      setFotoUri(SAMPLE_PHOTOS[categoria]);
      setCameraModalVisible(false);
    }
  };

  const handleEscolherGaleria = async () => {
    try {
      const currentMediaPerm =
        await ImagePicker.getMediaLibraryPermissionsAsync();
      const permission =
        currentMediaPerm.status === 'granted' && currentMediaPerm.granted
          ? currentMediaPerm
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permission.status !== 'granted' || !permission.granted) {
        Alert.alert(
          'Permissão de Galeria Negada',
          'Para anexar fotos da sua biblioteca, habilite a permissão de acesso às fotos nas configurações do sistema.',
          [
            { text: 'Agora Não', style: 'cancel' },
            {
              text: 'Abrir Configurações',
              onPress: () => {
                Linking.openSettings().catch(() => {});
              },
            },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: true,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setFotoUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert(
        'Erro ao Abrir Galeria',
        'Não foi possível acessar a galeria de imagens do dispositivo.'
      );
    }
  };

  const validateFields = (): boolean => {
    let valid = true;
    setOutrosError('');
    setTituloError('');
    setDescricaoError('');
    setEnderecoError('');
    setErrorMessage('');

    if (categoria === 'OUTROS' && !categoriaOutrosTexto.trim()) {
      setOutrosError(
        'Especifique a categoria do incidente para continuar.'
      );
      valid = false;
    }

    if (!titulo.trim() || titulo.trim().length < 5) {
      setTituloError(
        'Informe um título objetivo para o chamado (mínimo 5 caracteres).'
      );
      valid = false;
    }

    if (!descricao.trim() || descricao.trim().length < 10) {
      setDescricaoError(
        'Descreva os detalhes do incidente (mínimo 10 caracteres) para auxiliar a triagem da IA.'
      );
      valid = false;
    }

    if (!enderecoReferencia.trim()) {
      setEnderecoError(
        'Informe o endereço ou ponto de referência do local.'
      );
      valid = false;
    }

    return valid;
  };

  const handleFinishGuestFlow = (protocolo?: string) => {
    setGuestConfirmedOcorrencia(null);
    clearGuestSession(protocolo);
  };

  const handleSubmit = async () => {
    setSuccessBanner('');
    if (!validateFields()) {
      setErrorMessage(
        'Revise os campos obrigatórios destacados abaixo antes de enviar.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const customCatTrimmed = categoriaOutrosTexto.trim();
      const descricaoFinal =
        categoria === 'OUTROS' && customCatTrimmed
          ? `[Categoria Especificada: ${customCatTrimmed}] ${descricao.trim()}`
          : descricao.trim();

      const criada = await criarOcorrencia({
        titulo: titulo.trim(),
        descricao: descricaoFinal,
        categoria,
        categoriaCustomizada:
          categoria === 'OUTROS' ? customCatTrimmed : undefined,
        criticidade,
        latitude,
        longitude,
        enderecoReferencia: enderecoReferencia.trim(),
        fotoUrl: fotoUri || SAMPLE_PHOTOS[categoria],
        solicitanteNome: isGuestFlow ? guestNome : undefined,
        solicitanteTelefone: isGuestFlow ? guestTelefone : undefined,
        isGuest: isGuestFlow,
      });

      setTitulo('');
      setDescricao('');
      setCategoriaOutrosTexto('');
      setFotoUri('');
      setSuccessBanner(
        `Ocorrência #${criada.protocoloOs} registrada e enviada para triagem IA!`
      );

      if (isGuestFlow) {
        setGuestConfirmedOcorrencia(criada);
        if (Platform.OS !== 'web') {
          Alert.alert(
            'Chamado Registrado com Sucesso!',
            `Protocolo: #${criada.protocoloOs}\nSolicitante: ${guestNome} • ${guestTelefone}\nEncaminhado para: ${criada.secretariaRecomendada}`,
            [
              {
                text: 'Voltar para o Login',
                onPress: () => handleFinishGuestFlow(criada.protocoloOs),
              },
            ]
          );
        }
        return;
      }

      if (Platform.OS !== 'web') {
        Alert.alert(
          'Chamado Registrado com Sucesso!',
          `Protocolo: ${criada.protocoloOs}\nEncaminhado via RabbitMQ para: ${criada.secretariaRecomendada}`,
          [
            {
              text: 'Ir para o Painel (Dashboard)',
              onPress: () => navigation.navigate('Dashboard'),
            },
            {
              text: 'Ver Meus Chamados',
              onPress: () => navigation.navigate('MyOcorrencias'),
            },
          ]
        );
      } else {
        setTimeout(() => {
          navigation.navigate('Dashboard');
        }, 900);
      }
    } catch (err: any) {
      const apiMsg =
        err?.response?.data?.message ||
        err?.message ||
        'Não foi possível registrar o chamado (verifique os campos obrigatórios).';
      setErrorMessage(apiMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const isOutrosSelected = categoria === 'OUTROS';

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <Appbar.Header
        mode="small"
        elevated
        statusBarHeight={0}
        style={{ backgroundColor: theme.colors.surface }}
      >
        {isGuestFlow && (
          <Appbar.BackAction
            onPress={() => clearGuestSession()}
            accessibilityLabel="Voltar para a tela de Login"
          />
        )}
        <Appbar.Content
          title="Abrir Nova Ocorrência"
          subtitle={
            isGuestFlow
              ? 'Modo Rápido sem Login'
              : 'Triagem Spring AI + RabbitMQ'
          }
        />
        <IconButton
          icon={isDarkMode ? 'sunny-outline' : 'moon-outline'}
          iconColor={theme.colors.primary}
          onPress={toggleTheme}
          accessibilityLabel="Alternar entre modo claro e escuro"
        />
        <IconButton
          icon="log-out-outline"
          iconColor={theme.colors.error}
          onPress={isGuestFlow ? () => clearGuestSession() : signOut}
          accessibilityLabel={
            isGuestFlow ? 'Voltar para o Login' : 'Sair da Conta'
          }
        />
      </Appbar.Header>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xxl },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Banner / Chip identificando o Solicitante no Modo Convidado (Sem Login) */}
          {isGuestFlow && !!guestNome && (
            <Surface
              elevation={0}
              style={[
                styles.guestBannerSurface,
                {
                  backgroundColor: theme.colors.secondaryContainer,
                  borderColor: theme.colors.secondary,
                },
              ]}
            >
              <Chip
                mode="flat"
                icon="account-check-outline"
                style={{ backgroundColor: theme.colors.secondaryContainer }}
                textStyle={{
                  color: theme.colors.onSecondaryContainer,
                  fontWeight: '700',
                  fontSize: 12,
                }}
              >
                Solicitante: {guestNome} • {guestTelefone}
              </Chip>
            </Surface>
          )}

          <Surface style={styles.headerBlock} elevation={0}>
            <Chip
              compact
              mode="flat"
              icon="sparkles-outline"
              style={[
                styles.aiChip,
                { backgroundColor: theme.colors.primaryContainer },
              ]}
              textStyle={{
                color: theme.colors.onPrimaryContainer,
                fontSize: 10.5,
                fontWeight: '700',
              }}
            >
              TRIAGEM AUTOMÁTICA SPRING AI + RABBITMQ
            </Chip>
            <Text
              variant="bodyMedium"
              style={{
                color: theme.colors.onSurfaceVariant,
                marginTop: spacing.xs,
              }}
            >
              Registre um problema urbano com geolocalização GPS e foto. Nossa
              IA classifica a gravidade e aciona a secretaria responsável.
            </Text>
          </Surface>

          {!!errorMessage && (
            <Surface
              elevation={0}
              style={[
                styles.feedbackBanner,
                { backgroundColor: theme.colors.errorContainer },
              ]}
            >
              <Icon
                source="alert-circle-outline"
                size={18}
                color={theme.colors.onErrorContainer}
              />
              <Text
                variant="bodySmall"
                style={[
                  styles.feedbackText,
                  { color: theme.colors.onErrorContainer },
                ]}
              >
                {errorMessage}
              </Text>
            </Surface>
          )}

          {!!successBanner && (
            <Surface
              elevation={0}
              style={[
                styles.feedbackBanner,
                { backgroundColor: theme.colors.primaryContainer },
              ]}
            >
              <Icon
                source="checkmark-circle-outline"
                size={18}
                color={theme.colors.onPrimaryContainer}
              />
              <Text
                variant="bodySmall"
                style={[
                  styles.feedbackText,
                  { color: theme.colors.onPrimaryContainer },
                ]}
              >
                {successBanner}
              </Text>
            </Surface>
          )}

          {/* 1. CATEGORIA DO INCIDENTE (GRID 3x2 + 1 EM LARGURA TOTAL) */}
          <Text
            variant="titleSmall"
            style={[
              styles.sectionLabel,
              { color: theme.colors.onBackground },
            ]}
          >
            1. Categoria do Incidente
          </Text>

          <Surface style={styles.categorySection} elevation={0}>
            {/* Primeiras 6 categorias em Grid 3 colunas x 2 linhas */}
            <Surface style={styles.categoryGrid3x2} elevation={0}>
              {GRID_3X2_CATEGORIAS.map((catKey) => {
                const item = CATEGORIAS_META[catKey];
                const isSelected = categoria === catKey;
                const cardBg = isSelected
                  ? theme.colors.secondaryContainer
                  : theme.colors.surface;
                const cardBorder = isSelected
                  ? theme.colors.primary
                  : theme.colors.outlineVariant;
                const contentColor = isSelected
                  ? theme.colors.onSecondaryContainer
                  : theme.colors.onSurfaceVariant;

                return (
                  <Surface
                    key={catKey}
                    mode="flat"
                    elevation={0}
                    style={[
                      styles.categorySurfaceCard,
                      {
                        backgroundColor: cardBg,
                        borderColor: cardBorder,
                        borderWidth: isSelected ? 1.5 : 1,
                      },
                    ]}
                  >
                    <TouchableRipple
                      borderless
                      onPress={() => handleSelectCategoria(catKey)}
                      style={styles.categoryRippleVertical}
                    >
                      <Surface
                        style={styles.categoryInnerVertical}
                        elevation={0}
                      >
                        <Icon
                          source={item.icon}
                          size={24}
                          color={contentColor}
                        />
                        <Text
                          variant="labelMedium"
                          numberOfLines={2}
                          style={[
                            styles.categoryLabelCenter,
                            {
                              color: contentColor,
                              fontWeight: isSelected ? '700' : '500',
                            },
                          ]}
                        >
                          {item.label}
                        </Text>
                      </Surface>
                    </TouchableRipple>
                  </Surface>
                );
              })}
            </Surface>

            {/* 7ª Categoria ("Outros") na 3ª linha ocupando 100% da largura */}
            <Surface
              mode="flat"
              elevation={0}
              style={[
                styles.outrosFullWidthSurface,
                {
                  backgroundColor: isOutrosSelected
                    ? theme.colors.secondaryContainer
                    : theme.colors.surface,
                  borderColor: isOutrosSelected
                    ? theme.colors.primary
                    : theme.colors.outlineVariant,
                  borderWidth: isOutrosSelected ? 1.5 : 1,
                },
              ]}
            >
              <TouchableRipple
                borderless
                onPress={() => handleSelectCategoria('OUTROS')}
                style={styles.outrosRippleHorizontal}
              >
                <Surface style={styles.outrosInnerHorizontal} elevation={0}>
                  <Icon
                    source="dots-horizontal"
                    size={24}
                    color={
                      isOutrosSelected
                        ? theme.colors.onSecondaryContainer
                        : theme.colors.onSurfaceVariant
                    }
                  />
                  <Text
                    variant="labelMedium"
                    style={{
                      color: isOutrosSelected
                        ? theme.colors.onSecondaryContainer
                        : theme.colors.onSurfaceVariant,
                      fontWeight: isOutrosSelected ? '700' : '500',
                    }}
                  >
                    Outros (Especificar)
                  </Text>
                </Surface>
              </TouchableRipple>
            </Surface>

            {/* Campo condicional obrigatório quando "Outros" estiver selecionado */}
            {isOutrosSelected && (
              <Surface style={styles.outrosInputContainer} elevation={0}>
                <TextInput
                  mode="outlined"
                  label="Especifique a categoria do incidente"
                  placeholder="Ex.: Fiação caída, mobiliário urbano danificado, poda..."
                  value={categoriaOutrosTexto}
                  onChangeText={(text) => {
                    setCategoriaOutrosTexto(text);
                    if (outrosError) setOutrosError('');
                  }}
                  error={!!outrosError}
                  disabled={submitting}
                  style={{ backgroundColor: theme.colors.surface }}
                  left={<TextInput.Icon icon="dots-horizontal" />}
                />
                <HelperText
                  type={outrosError ? 'error' : 'info'}
                  visible
                  style={styles.helperText}
                >
                  {outrosError ||
                    'Obrigatório: descreva brevemente o tipo de ocorrência.'}
                </HelperText>
              </Surface>
            )}
          </Surface>

          {/* 2. GRAU DE CRITICIDADE / RISCO */}
          <Text
            variant="titleSmall"
            style={[
              styles.sectionLabel,
              { color: theme.colors.onBackground },
            ]}
          >
            2. Grau de Criticidade / Risco
          </Text>
          <Surface style={styles.criticidadeRow} elevation={0}>
            {(
              ['CRITICA', 'ALTA', 'MEDIA', 'BAIXA'] as CriticidadeNivel[]
            ).map((nivel) => {
              const isSelected = criticidade === nivel;
              const palette = getCriticidadeColors(theme, nivel);
              return (
                <Chip
                  key={nivel}
                  selected={isSelected}
                  mode={isSelected ? 'flat' : 'outlined'}
                  onPress={() => setCriticidade(nivel)}
                  style={[
                    styles.criticidadeChip,
                    isSelected && { backgroundColor: palette.container },
                  ]}
                  textStyle={{
                    color: isSelected
                      ? palette.onContainer
                      : theme.colors.onSurfaceVariant,
                    fontWeight: isSelected ? '700' : '500',
                    fontSize: 11.5,
                  }}
                >
                  {CRITICIDADE_META[nivel].label}
                </Chip>
              );
            })}
          </Surface>

          {/* 3 & 4. TÍTULO E DESCRIÇÃO PADRONIZADOS COM TEXTINPUT + HELPERTEXT */}
          <Surface style={styles.formSection} elevation={0}>
            <Surface style={styles.fieldWrapper} elevation={0}>
              <TextInput
                mode="outlined"
                label="3. Título Resumido da Ocorrência"
                placeholder="Ex.: Cratera na faixa direita da Av. Paulista"
                maxLength={100}
                disabled={submitting}
                error={!!tituloError}
                value={titulo}
                onChangeText={(text) => {
                  setTitulo(text);
                  if (tituloError) setTituloError('');
                }}
                style={{ backgroundColor: theme.colors.surface }}
                left={<TextInput.Icon icon="document-text-outline" />}
              />
              {!!tituloError && (
                <HelperText
                  type="error"
                  visible={!!tituloError}
                  style={styles.helperText}
                >
                  {tituloError}
                </HelperText>
              )}
            </Surface>

            <Surface style={styles.fieldWrapper} elevation={0}>
              <TextInput
                mode="outlined"
                label="4. Descrição Detalhada do Problema"
                placeholder="Informe dimensões aproximadas, riscos ao trânsito ou pedestres e pontos de referência..."
                multiline
                numberOfLines={4}
                maxLength={1000}
                disabled={submitting}
                error={!!descricaoError}
                value={descricao}
                onChangeText={(text) => {
                  setDescricao(text);
                  if (descricaoError) setDescricaoError('');
                }}
                style={[
                  styles.multilineInput,
                  { backgroundColor: theme.colors.surface },
                ]}
                left={<TextInput.Icon icon="chatbox-ellipses-outline" />}
              />
              <HelperText
                type={descricaoError ? 'error' : 'info'}
                visible
                style={styles.helperText}
              >
                {descricaoError ||
                  `${descricao.length}/1000 caracteres • Detalhes auxiliam a triagem automática pela IA.`}
              </HelperText>
            </Surface>
          </Surface>

          {/* 5. LOCALIZAÇÃO E COORDENADAS GPS */}
          <Card
            mode="elevated"
            elevation={1}
            style={[
              styles.sectionCard,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            <Card.Content>
              <Surface style={styles.geoHeader} elevation={0}>
                <Surface style={styles.geoTitleRow} elevation={0}>
                  <Icon
                    source="location"
                    size={18}
                    color={theme.colors.secondary}
                  />
                  <Text
                    variant="titleSmall"
                    style={{
                      color: theme.colors.onSurface,
                      fontWeight: '700',
                    }}
                  >
                    5. Coordenadas GPS (Somente Leitura)
                  </Text>
                </Surface>
                <Chip
                  compact
                  mode="flat"
                  style={{ backgroundColor: theme.colors.secondaryContainer }}
                  textStyle={{
                    color: theme.colors.onSecondaryContainer,
                    fontSize: 10.5,
                    fontWeight: '700',
                  }}
                >
                  GPS Ativo
                </Chip>
              </Surface>

              <Surface style={styles.coordsReadOnlyRow} elevation={0}>
                <Surface style={styles.coordCol} elevation={0}>
                  <TextInput
                    mode="outlined"
                    label="Latitude"
                    value={latitude.toFixed(6)}
                    editable={false}
                    disabled
                    style={{ backgroundColor: theme.colors.surface }}
                    left={<TextInput.Icon icon="compass-outline" />}
                  />
                </Surface>
                <Surface style={styles.coordCol} elevation={0}>
                  <TextInput
                    mode="outlined"
                    label="Longitude"
                    value={longitude.toFixed(6)}
                    editable={false}
                    disabled
                    style={{ backgroundColor: theme.colors.surface }}
                    left={<TextInput.Icon icon="navigate-outline" />}
                  />
                </Surface>
              </Surface>

              <Surface style={styles.fieldWrapper} elevation={0}>
                <TextInput
                  mode="outlined"
                  label="Endereço / Ponto de Referência"
                  placeholder="Rua, número e bairro"
                  disabled={submitting}
                  error={!!enderecoError}
                  value={enderecoReferencia}
                  onChangeText={(text) => {
                    setEnderecoReferencia(text);
                    if (enderecoError) setEnderecoError('');
                  }}
                  style={{ backgroundColor: theme.colors.surface }}
                  left={<TextInput.Icon icon="map-outline" />}
                />
                {!!enderecoError && (
                  <HelperText
                    type="error"
                    visible={!!enderecoError}
                    style={styles.helperText}
                  >
                    {enderecoError}
                  </HelperText>
                )}
              </Surface>

              <Button
                mode="outlined"
                icon="locate-outline"
                loading={loadingGps}
                disabled={loadingGps || submitting}
                onPress={() => handleCapturarGps(false)}
                style={styles.actionButton}
                contentStyle={styles.actionButtonContent}
              >
                {loadingGps
                  ? 'Obtendo satélites GPS...'
                  : 'Obter Localização Atual (GPS)'}
              </Button>
            </Card.Content>
          </Card>

          {/* 6. CAPTURA DE IMAGEM (CÂMERA / GALERIA) */}
          <Card
            mode="elevated"
            elevation={1}
            style={[
              styles.sectionCard,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            <Card.Content>
              <Surface style={styles.geoTitleRow} elevation={0}>
                <Icon
                  source="camera"
                  size={18}
                  color={theme.colors.primary}
                />
                <Text
                  variant="titleSmall"
                  style={{
                    color: theme.colors.onSurface,
                    fontWeight: '700',
                  }}
                >
                  6. Captura de Imagem (Câmera / Galeria)
                </Text>
              </Surface>
              <HelperText
                type="info"
                visible
                style={[styles.helperText, { marginBottom: spacing.sm }]}
              >
                Fotografe a anomalia viária para que o modelo Gemini 1.5 Flash
                valide a severidade e gere o parecer técnico.
              </HelperText>

              {fotoUri ? (
                <Card
                  mode="outlined"
                  style={[
                    styles.previewBox,
                    { backgroundColor: theme.colors.surfaceVariant },
                  ]}
                >
                  <Image
                    source={{ uri: fotoUri }}
                    style={styles.previewImage}
                  />
                  <Surface style={styles.previewMetaBar} elevation={0}>
                    <Surface style={styles.previewBadge} elevation={0}>
                      <Icon
                        source="checkmark-circle"
                        size={16}
                        color={theme.colors.primary}
                      />
                      <Text
                        variant="labelMedium"
                        style={{
                          color: theme.colors.primary,
                          fontWeight: '700',
                        }}
                      >
                        Miniatura da Foto Anexada
                      </Text>
                    </Surface>
                    <Button
                      mode="outlined"
                      compact
                      icon="trash-outline"
                      textColor={theme.colors.error}
                      onPress={() => setFotoUri('')}
                    >
                      Trocar Foto
                    </Button>
                  </Surface>
                </Card>
              ) : (
                <Surface style={styles.photoActionsRow} elevation={0}>
                  <Button
                    mode="outlined"
                    icon="camera-outline"
                    onPress={handleTirarFotoCamera}
                    style={styles.photoBtn}
                  >
                    Câmera
                  </Button>

                  <Button
                    mode="outlined"
                    icon="images-outline"
                    onPress={handleEscolherGaleria}
                    style={styles.photoBtn}
                  >
                    Galeria
                  </Button>

                  <Button
                    mode="outlined"
                    icon="sparkles-outline"
                    onPress={() => setFotoUri(SAMPLE_PHOTOS[categoria])}
                    style={styles.photoBtn}
                  >
                    Demo
                  </Button>
                </Surface>
              )}
            </Card.Content>
          </Card>

          {/* BOTÃO DE ENVIO PADRONIZADO */}
          <Button
            mode="contained"
            icon="paper-plane-outline"
            loading={submitting}
            disabled={submitting}
            onPress={handleSubmit}
            style={[
              styles.actionButton,
              {
                marginTop: spacing.xs,
                marginBottom: Math.max(insets.bottom, spacing.sm),
              },
            ]}
            contentStyle={styles.submitButtonContent}
            labelStyle={styles.submitButtonLabel}
          >
            Transmitir Chamado para Zeladoria
          </Button>
        </ScrollView>

        {/* Dialog MD3 de Permissão de Câmera Negada / Bloqueada */}
        <Portal>
          <Dialog
            visible={cameraPermissionDialogVisible}
            onDismiss={() => setCameraPermissionDialogVisible(false)}
            style={{ backgroundColor: theme.colors.surface }}
          >
            <Dialog.Icon icon="camera-off" color={theme.colors.error} />
            <Dialog.Title style={styles.dialogTitle}>
              Permissão de Câmera Necessária
            </Dialog.Title>
            <Dialog.Content>
              <Text
                variant="bodyMedium"
                style={{
                  color: theme.colors.onSurfaceVariant,
                  textAlign: 'center',
                }}
              >
                O acesso à câmera foi negado ou está bloqueado nas configurações
                do seu aparelho. Para fotografar a anomalia urbana e permitir a
                triagem visual pela IA da zeladoria, habilite a permissão da
                câmera nas configurações do dispositivo.
              </Text>
            </Dialog.Content>
            <Dialog.Actions style={styles.dialogActions}>
              <Button
                mode="text"
                onPress={() => setCameraPermissionDialogVisible(false)}
              >
                Agora Não
              </Button>
              <Button
                mode="contained"
                icon="cog-outline"
                onPress={handleOpenDeviceSettings}
              >
                Abrir Configurações
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>

        {/* Snackbar MD3 complementar quando a permissão de câmera é negada */}
        <Snackbar
          visible={cameraPermissionSnackbarVisible}
          onDismiss={() => setCameraPermissionSnackbarVisible(false)}
          duration={5000}
          action={{
            label: 'Configurações',
            onPress: handleOpenDeviceSettings,
          }}
          style={{
            marginBottom: Math.max(insets.bottom, spacing.md),
          }}
        >
          Permissão de câmera necessária para fotografar a ocorrência.
        </Snackbar>

        {/* Modal de confirmação de envio para o fluxo sem login (Convidado) */}
        <Portal>
          <PaperModal
            visible={!!guestConfirmedOcorrencia}
            onDismiss={() =>
              handleFinishGuestFlow(guestConfirmedOcorrencia?.protocoloOs)
            }
            contentContainerStyle={[
              styles.confirmGuestModal,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            {guestConfirmedOcorrencia && (
              <Surface style={styles.confirmGuestInner} elevation={0}>
                <Icon
                  source="checkmark-circle"
                  size={48}
                  color={theme.colors.primary}
                />
                <Text
                  variant="titleLarge"
                  style={{
                    color: theme.colors.onSurface,
                    fontWeight: '700',
                    textAlign: 'center',
                    marginTop: spacing.sm,
                  }}
                >
                  Chamado Registrado!
                </Text>
                <Chip
                  mode="flat"
                  style={{
                    backgroundColor: theme.colors.primaryContainer,
                    marginTop: spacing.sm,
                  }}
                  textStyle={{
                    color: theme.colors.onPrimaryContainer,
                    fontWeight: '700',
                  }}
                >
                  Protocolo #{guestConfirmedOcorrencia.protocoloOs}
                </Chip>
                <Text
                  variant="bodyMedium"
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    textAlign: 'center',
                    marginTop: spacing.sm,
                  }}
                >
                  Solicitante: {guestNome} • {guestTelefone}
                </Text>
                <Text
                  variant="bodySmall"
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    textAlign: 'center',
                    marginTop: spacing.xs,
                    marginBottom: spacing.lg,
                  }}
                >
                  Encaminhado via RabbitMQ para:{' '}
                  {guestConfirmedOcorrencia.secretariaRecomendada}
                </Text>

                <Button
                  mode="contained"
                  icon="arrow-back"
                  onPress={() =>
                    handleFinishGuestFlow(guestConfirmedOcorrencia.protocoloOs)
                  }
                  style={[styles.actionButton, { width: '100%' }]}
                  contentStyle={styles.actionButtonContent}
                >
                  Concluir e Voltar ao Login
                </Button>
              </Surface>
            )}
          </PaperModal>
        </Portal>

        <Modal
          visible={cameraModalVisible && cameraPermissionGranted}
          animationType="slide"
          transparent
          onRequestClose={() => setCameraModalVisible(false)}
        >
          <Surface
            elevation={0}
            style={[
              styles.cameraModalOverlay,
              { backgroundColor: theme.colors.backdrop },
            ]}
          >
            <Card
              mode="elevated"
              elevation={4}
              style={[
                styles.cameraModalCard,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <Card.Content>
                <Surface style={styles.cameraModalHeader} elevation={0}>
                  <Text
                    variant="titleMedium"
                    style={{
                      color: theme.colors.onSurface,
                      fontWeight: '700',
                    }}
                  >
                    Câmera Fix-It (Visor de Inspeção)
                  </Text>
                  <IconButton
                    icon="close"
                    onPress={() => setCameraModalVisible(false)}
                  />
                </Surface>

                <Surface
                  elevation={1}
                  style={[
                    styles.cameraViewWrapper,
                    { backgroundColor: theme.colors.surfaceVariant },
                  ]}
                >
                  {cameraPermissionGranted && (
                    <CameraView
                      ref={cameraRef}
                      style={styles.cameraView}
                      facing="back"
                    />
                  )}
                </Surface>

                <Button
                  mode="contained"
                  icon="camera"
                  onPress={handleCapturarPeloVisorExpoCamera}
                  style={styles.actionButton}
                  contentStyle={styles.actionButtonContent}
                >
                  Capturar Foto da Ocorrência
                </Button>
              </Card.Content>
            </Card>
          </Surface>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  guestBannerSurface: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.xs,
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  headerBlock: {
    marginBottom: spacing.lg,
    backgroundColor: 'transparent',
  },
  aiChip: {
    alignSelf: 'flex-start',
    marginBottom: spacing.xs,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  feedbackText: {
    flex: 1,
    fontWeight: '600',
  },
  sectionLabel: {
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  categorySection: {
    marginBottom: spacing.lg,
    backgroundColor: 'transparent',
  },
  categoryGrid3x2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
    backgroundColor: 'transparent',
  },
  categorySurfaceCard: {
    width: '31.5%',
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  categoryRippleVertical: {
    borderRadius: radius.md,
  },
  categoryInnerVertical: {
    minHeight: 86,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    backgroundColor: 'transparent',
  },
  categoryLabelCenter: {
    textAlign: 'center',
    lineHeight: 16,
  },
  outrosFullWidthSurface: {
    width: '100%',
    marginTop: spacing.sm,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  outrosRippleHorizontal: {
    borderRadius: radius.md,
  },
  outrosInnerHorizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: 'transparent',
  },
  outrosInputContainer: {
    marginTop: spacing.sm + 2,
    backgroundColor: 'transparent',
  },
  criticidadeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.lg,
    backgroundColor: 'transparent',
  },
  criticidadeChip: {
    flex: 1,
  },
  formSection: {
    marginTop: spacing.xs,
    backgroundColor: 'transparent',
  },
  fieldWrapper: {
    marginBottom: spacing.sm + 2,
    backgroundColor: 'transparent',
  },
  multilineInput: {
    minHeight: 104,
    textAlignVertical: 'top',
  },
  helperText: {
    paddingHorizontal: spacing.xs,
  },
  sectionCard: {
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
  },
  geoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  geoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'transparent',
  },
  coordsReadOnlyRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm + 2,
    backgroundColor: 'transparent',
  },
  coordCol: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  photoActionsRow: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
    backgroundColor: 'transparent',
  },
  photoBtn: {
    flex: 1,
    borderRadius: radius.md,
  },
  previewBox: {
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 175,
  },
  previewMetaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: 'transparent',
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'transparent',
  },
  actionButton: {
    borderRadius: radius.md,
  },
  actionButtonContent: {
    minHeight: 46,
  },
  submitButtonContent: {
    minHeight: 50,
  },
  submitButtonLabel: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  dialogTitle: {
    textAlign: 'center',
    fontWeight: '700',
  },
  dialogActions: {
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  confirmGuestModal: {
    marginHorizontal: spacing.xl,
    padding: spacing.xl,
    borderRadius: radius.xl,
  },
  confirmGuestInner: {
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  cameraModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  cameraModalCard: {
    borderRadius: radius.xl,
  },
  cameraModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    backgroundColor: 'transparent',
  },
  cameraViewWrapper: {
    height: 320,
    borderRadius: radius.md,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  cameraView: {
    flex: 1,
  },
});
