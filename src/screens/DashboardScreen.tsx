import React, { useEffect, useMemo, useState } from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  MD3Theme,
  SegmentedButtons,
  Surface,
  Text,
  useTheme,
} from 'react-native-paper';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import MapView, { Callout, Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { FixItLogo } from '../components/FixItLogo';
import { OcorrenciaCard } from '../components/OcorrenciaCard';
import { useAuth } from '../context/AuthContext';
import { useOcorrencias } from '../context/OcorrenciaContext';
import { useAppTheme } from '../context/ThemeContext';
import {
  CATEGORIAS_META,
  CRITICIDADE_META,
  STATUS_META,
} from '../services/mockData';
import {
  getCriticidadeColors,
  getStatusColors,
  radius,
  spacing,
} from '../styles/theme';
import {
  CriticidadeNivel,
  MainTabParamList,
  Ocorrencia,
} from '../types';

type Props = BottomTabScreenProps<MainTabParamList, 'Dashboard'>;

type FiltroCriticidade = 'TODAS' | CriticidadeNivel;
type ModoVisualizacao = 'MAPA_LISTA' | 'MAPA' | 'LISTA';

function getMarkerColor(theme: MD3Theme, ocorrencia: Ocorrencia): string {
  if (ocorrencia.status === 'CONCLUIDO') return theme.colors.primary;
  if (ocorrencia.status === 'EM_ANALISE') return theme.colors.tertiary;
  if (ocorrencia.status === 'EM_EXECUCAO') return theme.colors.secondary;
  if (ocorrencia.criticidade === 'CRITICA') return theme.colors.error;
  return getStatusColors(theme, ocorrencia.status).main;
}

function coordsToCanvasPosition(lat: number, lng: number, index: number) {
  const minLat = -23.57;
  const maxLat = -23.55;
  const minLng = -46.666;
  const maxLng = -46.645;

  const normY = ((maxLat - lat) / (maxLat - minLat)) * 72 + 14;
  const normX = ((lng - minLng) / (maxLng - minLng)) * 74 + 13;

  const clampedX = Math.max(12, Math.min(86, normX || 20 + ((index * 15) % 65)));
  const clampedY = Math.max(14, Math.min(82, normY || 22 + ((index * 17) % 60)));

  return { left: `${clampedX}%` as const, top: `${clampedY}%` as const };
}

export const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { isDarkMode, toggleTheme } = useAppTheme();
  const { user, signOut } = useAuth();
  const {
    ocorrencias,
    loading,
    error,
    listarOcorrencias,
    refreshOcorrencias,
  } = useOcorrencias();

  const [filtroCriticidade, setFiltroCriticidade] =
    useState<FiltroCriticidade>('TODAS');
  const [modoView, setModoView] = useState<ModoVisualizacao>('MAPA_LISTA');
  const [selectedPin, setSelectedPin] = useState<Ocorrencia | null>(null);

  useEffect(() => {
    listarOcorrencias().catch(() => {});
  }, [listarOcorrencias]);

  const ocorrenciasFiltradas = useMemo(() => {
    if (filtroCriticidade === 'TODAS') return ocorrencias;
    return ocorrencias.filter((o) => o.criticidade === filtroCriticidade);
  }, [ocorrencias, filtroCriticidade]);

  const activePin = useMemo(() => {
    if (
      selectedPin &&
      ocorrenciasFiltradas.some((o) => o.id === selectedPin.id)
    ) {
      return selectedPin;
    }
    return ocorrenciasFiltradas[0] || null;
  }, [selectedPin, ocorrenciasFiltradas]);

  const kpis = useMemo(() => {
    const total = ocorrencias.length;
    const criticasAltas = ocorrencias.filter(
      (o) => o.criticidade === 'CRITICA' || o.criticidade === 'ALTA'
    ).length;
    const emAndamento = ocorrencias.filter(
      (o) => o.status === 'EM_ANALISE' || o.status === 'EM_EXECUCAO'
    ).length;
    const concluidas = ocorrencias.filter(
      (o) => o.status === 'CONCLUIDO'
    ).length;
    return { total, criticasAltas, emAndamento, concluidas };
  }, [ocorrencias]);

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
        <Surface style={styles.appbarBrand} elevation={0}>
          <FixItLogo size="sm" showTagline={false} />
          <Surface style={styles.greetingBox} elevation={0}>
            <Text
              variant="labelSmall"
              style={{
                color: theme.colors.primary,
                fontWeight: '700',
                letterSpacing: 0.6,
              }}
            >
              {user?.perfil === 'ROLE_GESTOR'
                ? 'GESTÃO PÚBLICA'
                : 'PAINEL DE ZELADORIA'}
            </Text>
            <Text
              variant="titleMedium"
              numberOfLines={1}
              style={{ color: theme.colors.onSurface, fontWeight: '700' }}
            >
              Olá, {user?.nome?.split(' ')[0] || 'Munícipe'}
            </Text>
          </Surface>
        </Surface>

        <Button
          mode="contained"
          compact
          icon="add-circle"
          onPress={() => navigation.navigate('CreateOcorrencia')}
          style={styles.reportBtn}
        >
          Reportar
        </Button>

        <IconButton
          icon={isDarkMode ? 'sunny-outline' : 'moon-outline'}
          iconColor={theme.colors.primary}
          onPress={toggleTheme}
          accessibilityLabel="Alternar entre modo claro e escuro"
        />

        <IconButton
          icon="information-circle-outline"
          iconColor={theme.colors.secondary}
          onPress={() => navigation.navigate('About')}
          accessibilityLabel="Sobre o App"
        />

        <IconButton
          icon="log-out-outline"
          iconColor={theme.colors.error}
          onPress={signOut}
          accessibilityLabel="Sair da Conta"
        />
      </Appbar.Header>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refreshOcorrencias}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
      >
        <Surface style={styles.kpiGrid} elevation={0}>
          <Card
            mode="elevated"
            elevation={1}
            style={[styles.kpiCard, { backgroundColor: theme.colors.surface }]}
          >
            <Card.Content style={styles.kpiContent}>
              <Surface style={styles.kpiTopRow} elevation={0}>
                <Text
                  variant="headlineSmall"
                  style={{ color: theme.colors.onSurface, fontWeight: '800' }}
                >
                  {kpis.total}
                </Text>
                <Ionicons
                  name="layers-outline"
                  size={20}
                  color={theme.colors.secondary}
                />
              </Surface>
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Total Mapeado
              </Text>
            </Card.Content>
          </Card>

          <Card
            mode="elevated"
            elevation={1}
            style={[styles.kpiCard, { backgroundColor: theme.colors.surface }]}
          >
            <Card.Content style={styles.kpiContent}>
              <Surface style={styles.kpiTopRow} elevation={0}>
                <Text
                  variant="headlineSmall"
                  style={{ color: theme.colors.error, fontWeight: '800' }}
                >
                  {kpis.criticasAltas}
                </Text>
                <Ionicons
                  name="flame-outline"
                  size={20}
                  color={theme.colors.error}
                />
              </Surface>
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Críticas / Altas
              </Text>
            </Card.Content>
          </Card>

          <Card
            mode="elevated"
            elevation={1}
            style={[styles.kpiCard, { backgroundColor: theme.colors.surface }]}
          >
            <Card.Content style={styles.kpiContent}>
              <Surface style={styles.kpiTopRow} elevation={0}>
                <Text
                  variant="headlineSmall"
                  style={{ color: theme.colors.tertiary, fontWeight: '800' }}
                >
                  {kpis.emAndamento}
                </Text>
                <Ionicons
                  name="hardware-chip-outline"
                  size={20}
                  color={theme.colors.tertiary}
                />
              </Surface>
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Triagem IA / OS
              </Text>
            </Card.Content>
          </Card>

          <Card
            mode="elevated"
            elevation={1}
            style={[styles.kpiCard, { backgroundColor: theme.colors.surface }]}
          >
            <Card.Content style={styles.kpiContent}>
              <Surface style={styles.kpiTopRow} elevation={0}>
                <Text
                  variant="headlineSmall"
                  style={{ color: theme.colors.primary, fontWeight: '800' }}
                >
                  {kpis.concluidas}
                </Text>
                <Ionicons
                  name="checkmark-done-outline"
                  size={20}
                  color={theme.colors.primary}
                />
              </Surface>
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Concluídos
              </Text>
            </Card.Content>
          </Card>
        </Surface>

        <SegmentedButtons
          value={modoView}
          onValueChange={(val) => setModoView(val as ModoVisualizacao)}
          style={styles.modeSwitchContainer}
          buttons={[
            {
              value: 'MAPA_LISTA',
              label: 'Híbrido',
              icon: 'grid-outline',
            },
            {
              value: 'MAPA',
              label: 'Mapa',
              icon: 'map-outline',
            },
            {
              value: 'LISTA',
              label: `Lista (${ocorrenciasFiltradas.length})`,
              icon: 'list-outline',
            },
          ]}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {(
            ['TODAS', 'CRITICA', 'ALTA', 'MEDIA', 'BAIXA'] as FiltroCriticidade[]
          ).map((nivel) => {
            const isSelected = filtroCriticidade === nivel;
            const palette =
              nivel === 'TODAS'
                ? {
                    main: theme.colors.primary,
                    container: theme.colors.primaryContainer,
                    onContainer: theme.colors.onPrimaryContainer,
                  }
                : getCriticidadeColors(theme, nivel);
            const label =
              nivel === 'TODAS'
                ? 'Todas as Criticidades'
                : CRITICIDADE_META[nivel].label;

            return (
              <Chip
                key={nivel}
                selected={isSelected}
                showSelectedOverlay
                mode={isSelected ? 'flat' : 'outlined'}
                onPress={() => setFiltroCriticidade(nivel)}
                style={[
                  styles.filterChip,
                  isSelected && { backgroundColor: palette.container },
                ]}
                textStyle={{
                  color: isSelected
                    ? palette.onContainer
                    : theme.colors.onSurfaceVariant,
                  fontWeight: isSelected ? '700' : '500',
                }}
              >
                {label}
              </Chip>
            );
          })}
        </ScrollView>

        {(modoView === 'MAPA_LISTA' || modoView === 'MAPA') && (
          <Surface style={styles.mapSection} elevation={0}>
            <Card
              mode="outlined"
              style={[
                styles.mapCard,
                {
                  backgroundColor: theme.colors.surfaceVariant,
                  borderColor: theme.colors.outlineVariant,
                },
              ]}
            >
              <Surface
                elevation={0}
                style={[
                  styles.mapContainer,
                  { backgroundColor: theme.colors.surfaceVariant },
                  modoView === 'MAPA' && styles.mapContainerExpanded,
                ]}
              >
                {Platform.OS !== 'web' ? (
                  <MapView
                    style={styles.nativeMapView}
                    userInterfaceStyle={isDarkMode ? 'dark' : 'light'}
                    showsUserLocation
                    showsMyLocationButton
                    initialRegion={{
                      latitude: -23.5614,
                      longitude: -46.6558,
                      latitudeDelta: 0.025,
                      longitudeDelta: 0.025,
                    }}
                  >
                    {ocorrenciasFiltradas.map((item) => {
                      const markerColor = getMarkerColor(theme, item);
                      const statusLabel = STATUS_META[item.status].label;
                      const catLabel = CATEGORIAS_META[item.categoria].label;

                      return (
                        <Marker
                          key={item.id}
                          coordinate={{
                            latitude: item.latitude,
                            longitude: item.longitude,
                          }}
                          pinColor={markerColor}
                          onPress={() => setSelectedPin(item)}
                        >
                          <Callout tooltip>
                            <Surface
                              elevation={2}
                              style={[
                                styles.calloutCard,
                                { backgroundColor: theme.colors.surface },
                              ]}
                            >
                              <Text
                                variant="labelSmall"
                                style={{
                                  color: markerColor,
                                  fontWeight: '700',
                                }}
                              >
                                {statusLabel.toUpperCase()} • {item.criticidade}
                              </Text>
                              <Text
                                variant="titleSmall"
                                numberOfLines={2}
                                style={{
                                  color: theme.colors.onSurface,
                                  marginTop: 2,
                                }}
                              >
                                {item.titulo}
                              </Text>
                              <Text
                                variant="labelSmall"
                                style={{
                                  color: theme.colors.secondary,
                                  marginTop: 2,
                                }}
                              >
                                {catLabel}
                              </Text>
                              <Text
                                variant="bodySmall"
                                numberOfLines={1}
                                style={{
                                  color: theme.colors.onSurfaceVariant,
                                  marginTop: 2,
                                }}
                              >
                                {item.enderecoReferencia}
                              </Text>
                            </Surface>
                          </Callout>
                        </Marker>
                      );
                    })}
                  </MapView>
                ) : (
                  <>
                    <Surface
                      elevation={0}
                      style={[
                        styles.gridLineHorizontal,
                        {
                          top: '25%',
                          backgroundColor: theme.colors.outlineVariant,
                        },
                      ]}
                    >
                      {null}
                    </Surface>
                    <Surface
                      elevation={0}
                      style={[
                        styles.gridLineHorizontal,
                        {
                          top: '50%',
                          backgroundColor: theme.colors.outlineVariant,
                        },
                      ]}
                    >
                      {null}
                    </Surface>
                    <Surface
                      elevation={0}
                      style={[
                        styles.gridLineHorizontal,
                        {
                          top: '75%',
                          backgroundColor: theme.colors.outlineVariant,
                        },
                      ]}
                    >
                      {null}
                    </Surface>
                    <Surface
                      elevation={0}
                      style={[
                        styles.gridLineVertical,
                        {
                          left: '25%',
                          backgroundColor: theme.colors.outlineVariant,
                        },
                      ]}
                    >
                      {null}
                    </Surface>
                    <Surface
                      elevation={0}
                      style={[
                        styles.gridLineVertical,
                        {
                          left: '50%',
                          backgroundColor: theme.colors.outlineVariant,
                        },
                      ]}
                    >
                      {null}
                    </Surface>
                    <Surface
                      elevation={0}
                      style={[
                        styles.gridLineVertical,
                        {
                          left: '75%',
                          backgroundColor: theme.colors.outlineVariant,
                        },
                      ]}
                    >
                      {null}
                    </Surface>

                    <Surface
                      elevation={0}
                      style={[
                        styles.avenuePaulista,
                        {
                          backgroundColor: theme.colors.secondaryContainer,
                          borderColor: theme.colors.secondary,
                        },
                      ]}
                    >
                      {null}
                    </Surface>

                    <Chip
                      compact
                      mode="flat"
                      icon="navigate-circle-outline"
                      style={[
                        styles.mapRoadChip,
                        { backgroundColor: theme.colors.surface },
                      ]}
                      textStyle={{
                        color: theme.colors.onSurface,
                        fontSize: 10,
                        fontWeight: '700',
                      }}
                    >
                      SÃO PAULO • EIXO PAULISTA / CENTRO EXPANDIDO
                    </Chip>

                    <Text
                      variant="labelSmall"
                      style={[
                        styles.mapStreetName,
                        {
                          top: '44%',
                          left: '34%',
                          color: theme.colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      AV. PAULISTA
                    </Text>
                    <Text
                      variant="labelSmall"
                      style={[
                        styles.mapStreetName,
                        {
                          top: '20%',
                          left: '14%',
                          color: theme.colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      CONSOLAÇÃO
                    </Text>
                    <Text
                      variant="labelSmall"
                      style={[
                        styles.mapStreetName,
                        {
                          bottom: '18%',
                          right: '14%',
                          color: theme.colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      JARDINS / BELA VISTA
                    </Text>

                    {ocorrenciasFiltradas.map((item, idx) => {
                      const pos = coordsToCanvasPosition(
                        item.latitude,
                        item.longitude,
                        idx
                      );
                      const pinColor = getMarkerColor(theme, item);
                      const isSelected = activePin?.id === item.id;
                      const catMeta = CATEGORIAS_META[item.categoria];

                      return (
                        <Surface
                          key={item.id}
                          elevation={isSelected ? 4 : 2}
                          style={[
                            styles.mapPinWrapper,
                            pos,
                            isSelected && styles.mapPinWrapperSelected,
                          ]}
                        >
                          <IconButton
                            icon={catMeta.icon}
                            size={isSelected ? 18 : 15}
                            mode="contained"
                            containerColor={pinColor}
                            iconColor={theme.colors.surface}
                            onPress={() => setSelectedPin(item)}
                            style={styles.pinButton}
                          />
                        </Surface>
                      );
                    })}
                  </>
                )}

                <Surface
                  elevation={1}
                  style={[
                    styles.mapLegendBar,
                    { backgroundColor: theme.colors.surface },
                  ]}
                >
                  <Text
                    variant="labelSmall"
                    style={{ color: theme.colors.error, fontWeight: '700' }}
                  >
                    ● Aberto/Crítico
                  </Text>
                  <Text
                    variant="labelSmall"
                    style={{ color: theme.colors.tertiary, fontWeight: '700' }}
                  >
                    ● Em Análise
                  </Text>
                  <Text
                    variant="labelSmall"
                    style={{ color: theme.colors.secondary, fontWeight: '700' }}
                  >
                    ● Execução
                  </Text>
                  <Text
                    variant="labelSmall"
                    style={{ color: theme.colors.primary, fontWeight: '700' }}
                  >
                    ● Concluído
                  </Text>
                </Surface>
              </Surface>
            </Card>

            {activePin && (
              <Card
                mode="elevated"
                elevation={1}
                style={[
                  styles.selectedPinCard,
                  { backgroundColor: theme.colors.surface },
                ]}
              >
                <Card.Content>
                  <Surface style={styles.selectedPinBadgeRow} elevation={0}>
                    <Chip
                      compact
                      mode="flat"
                      style={{
                        backgroundColor: getCriticidadeColors(
                          theme,
                          activePin.criticidade
                        ).container,
                      }}
                      textStyle={{
                        color: getCriticidadeColors(
                          theme,
                          activePin.criticidade
                        ).onContainer,
                        fontSize: 10.5,
                        fontWeight: '700',
                      }}
                    >
                      CRITICIDADE {activePin.criticidade} •{' '}
                      {CRITICIDADE_META[activePin.criticidade].slaHoras}
                    </Chip>

                    <Text
                      variant="labelSmall"
                      style={{ color: theme.colors.secondary }}
                    >
                      {activePin.latitude.toFixed(4)},{' '}
                      {activePin.longitude.toFixed(4)}
                    </Text>
                  </Surface>

                  <Text
                    variant="titleMedium"
                    style={{
                      color: theme.colors.onSurface,
                      fontWeight: '700',
                      marginTop: spacing.xs,
                    }}
                  >
                    {activePin.titulo}
                  </Text>
                  <Text
                    variant="bodySmall"
                    style={{
                      color: theme.colors.onSurfaceVariant,
                      marginTop: 2,
                    }}
                  >
                    {activePin.enderecoReferencia}
                  </Text>

                  <Divider style={{ marginVertical: spacing.sm }} />

                  <Surface style={styles.selectedPinFooter} elevation={0}>
                    <Chip
                      compact
                      mode="flat"
                      icon={STATUS_META[activePin.status].icon}
                      style={{
                        backgroundColor: getStatusColors(
                          theme,
                          activePin.status
                        ).container,
                      }}
                      textStyle={{
                        color: getStatusColors(theme, activePin.status)
                          .onContainer,
                        fontSize: 11,
                        fontWeight: '700',
                      }}
                    >
                      {STATUS_META[activePin.status].label}
                    </Chip>

                    <Text
                      variant="bodySmall"
                      numberOfLines={1}
                      style={[
                        styles.secretariaText,
                        { color: theme.colors.onSurfaceVariant },
                      ]}
                    >
                      {activePin.secretariaRecomendada}
                    </Text>
                  </Surface>
                </Card.Content>
              </Card>
            )}
          </Surface>
        )}

        {(modoView === 'MAPA_LISTA' || modoView === 'LISTA') && (
          <Surface style={styles.listSection} elevation={0}>
            <Surface style={styles.sectionHeaderRow} elevation={0}>
              <Text
                variant="titleMedium"
                style={{ color: theme.colors.onBackground, fontWeight: '700' }}
              >
                Ocorrências Georreferenciadas
              </Text>
              <Chip compact mode="flat">
                {ocorrenciasFiltradas.length} registros
              </Chip>
            </Surface>

            {!!error && (
              <Card
                mode="outlined"
                style={[
                  styles.errorCard,
                  {
                    backgroundColor: theme.colors.errorContainer,
                    borderColor: theme.colors.error,
                  },
                ]}
              >
                <Card.Content style={styles.errorCardContent}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={24}
                    color={theme.colors.onErrorContainer}
                  />
                  <Text
                    variant="bodyMedium"
                    style={{
                      color: theme.colors.onErrorContainer,
                      textAlign: 'center',
                    }}
                  >
                    {error}
                  </Text>
                  <Button
                    mode="contained"
                    icon="refresh-outline"
                    onPress={() => listarOcorrencias().catch(() => {})}
                  >
                    Tentar Novamente
                  </Button>
                </Card.Content>
              </Card>
            )}

            {loading && ocorrencias.length === 0 ? (
              <Card
                mode="elevated"
                elevation={1}
                style={[
                  styles.loadingCard,
                  { backgroundColor: theme.colors.surface },
                ]}
              >
                <Card.Content style={styles.loadingCardContent}>
                  <ActivityIndicator
                    size="large"
                    color={theme.colors.primary}
                  />
                  <Text
                    variant="bodyMedium"
                    style={{
                      color: theme.colors.onSurfaceVariant,
                      marginTop: spacing.md,
                      textAlign: 'center',
                    }}
                  >
                    Sincronizando ocorrências com a API Fix-It...
                  </Text>
                </Card.Content>
              </Card>
            ) : (
              ocorrenciasFiltradas.map((item) => (
                <OcorrenciaCard
                  key={item.id}
                  ocorrencia={item}
                  onPress={() => setSelectedPin(item)}
                />
              ))
            )}
          </Surface>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  appbarBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    paddingLeft: spacing.sm,
    backgroundColor: 'transparent',
  },
  greetingBox: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  reportBtn: {
    marginRight: spacing.xs,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  kpiCard: {
    flex: 1,
    minWidth: '47%',
    borderRadius: radius.md,
  },
  kpiContent: {
    paddingVertical: spacing.sm + 2,
  },
  kpiTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  modeSwitchContainer: {
    marginBottom: spacing.md,
  },
  filterScroll: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  filterChip: {
    borderRadius: radius.full,
  },
  mapSection: {
    marginBottom: spacing.lg,
    backgroundColor: 'transparent',
  },
  mapCard: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  mapContainer: {
    height: 270,
    position: 'relative',
    overflow: 'hidden',
  },
  mapContainerExpanded: {
    height: 390,
  },
  nativeMapView: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  calloutCard: {
    width: 220,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  gridLineHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.35,
  },
  gridLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    opacity: 0.35,
  },
  avenuePaulista: {
    position: 'absolute',
    top: '48%',
    left: -20,
    right: -20,
    height: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    opacity: 0.45,
    transform: [{ rotate: '-14deg' }],
  },
  mapRoadChip: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  mapStreetName: {
    position: 'absolute',
    opacity: 0.65,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  mapPinWrapper: {
    position: 'absolute',
    marginLeft: -20,
    marginTop: -20,
    borderRadius: radius.full,
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  mapPinWrapperSelected: {
    zIndex: 10,
  },
  pinButton: {
    margin: 0,
  },
  mapLegendBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  selectedPinCard: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
  },
  selectedPinBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  selectedPinFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: 'transparent',
  },
  secretariaText: {
    flex: 1,
    textAlign: 'right',
  },
  listSection: {
    marginTop: spacing.xs,
    backgroundColor: 'transparent',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  loadingCard: {
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  loadingCardContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  errorCard: {
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  errorCardContent: {
    alignItems: 'center',
    gap: spacing.sm,
  },
});
