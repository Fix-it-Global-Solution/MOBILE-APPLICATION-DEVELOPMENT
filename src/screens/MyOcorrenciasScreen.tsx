import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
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
  Avatar,
  Card,
  Chip,
  Divider,
  IconButton,
  SegmentedButtons,
  Surface,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CustomInput } from '../components/CustomInput';
import { OcorrenciaCard } from '../components/OcorrenciaCard';
import { PrimaryButton } from '../components/PrimaryButton';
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
  CategoriaOcorrencia,
  CriticidadeNivel,
  MainTabParamList,
  Ocorrencia,
  StatusOcorrencia,
} from '../types';

type Props = BottomTabScreenProps<MainTabParamList, 'MyOcorrencias'>;
type EscopoGestor = 'TODAS_OS' | 'MEUS_REGISTROS';

export const MyOcorrenciasScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { isDarkMode, toggleTheme } = useAppTheme();
  const { user, signOut } = useAuth();
  const isGestor = user?.perfil === 'ROLE_GESTOR';

  const {
    ocorrencias,
    minhasOcorrencias,
    loading,
    refreshOcorrencias,
    atualizarOcorrencia,
    cancelarOcorrencia,
  } = useOcorrencias();

  const [escopoGestor, setEscopoGestor] = useState<EscopoGestor>('TODAS_OS');
  const [busca, setBusca] = useState('');
  const [detalheSelecionado, setDetalheSelecionado] =
    useState<Ocorrencia | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] =
    useState<Ocorrencia | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [successFeedback, setSuccessFeedback] = useState('');

  const [editItem, setEditItem] = useState<Ocorrencia | null>(null);
  const [editTitulo, setEditTitulo] = useState('');
  const [editDescricao, setEditDescricao] = useState('');
  const [editCategoria, setEditCategoria] =
    useState<CategoriaOcorrencia>('ASFALTO_BURACO');
  const [editCriticidade, setEditCriticidade] =
    useState<CriticidadeNivel>('CRITICA');
  const [editEndereco, setEditEndereco] = useState('');
  const [editStatus, setEditStatus] = useState<StatusOcorrencia>('ABERTO');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  const baseList = useMemo(() => {
    if (!isGestor) {
      return minhasOcorrencias;
    }
    return escopoGestor === 'TODAS_OS' ? ocorrencias : minhasOcorrencias;
  }, [isGestor, escopoGestor, ocorrencias, minhasOcorrencias]);

  const listaFiltrada = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return baseList;
    return baseList.filter(
      (item) =>
        item.titulo.toLowerCase().includes(termo) ||
        item.enderecoReferencia.toLowerCase().includes(termo) ||
        item.autorNome.toLowerCase().includes(termo) ||
        (item.protocoloOs || '').toLowerCase().includes(termo)
    );
  }, [baseList, busca]);

  const handleOpenEditModal = (item: Ocorrencia) => {
    setActionError('');
    setSuccessFeedback('');
    setEditError('');
    setEditItem(item);
    setEditTitulo(item.titulo);
    setEditDescricao(item.descricao);
    setEditCategoria(item.categoria);
    setEditCriticidade(item.criticidade);
    setEditEndereco(item.enderecoReferencia);
    setEditStatus(item.status);
  };

  const handleSaveEdit = async () => {
    if (!editItem) return;
    setEditError('');

    if (!editTitulo.trim() || editTitulo.trim().length < 5) {
      setEditError('Informe um título com no mínimo 5 caracteres.');
      return;
    }

    if (!editDescricao.trim() || editDescricao.trim().length < 10) {
      setEditError('Informe uma descrição com no mínimo 10 caracteres.');
      return;
    }

    if (!editEndereco.trim()) {
      setEditError('Informe o endereço ou ponto de referência.');
      return;
    }

    setSavingEdit(true);
    try {
      const atualizada = await atualizarOcorrencia(editItem.id, {
        titulo: editTitulo,
        descricao: editDescricao,
        categoria: editCategoria,
        criticidade: editCriticidade,
        enderecoReferencia: editEndereco,
        status: isGestor ? editStatus : editItem.status,
      });

      if (detalheSelecionado?.id === atualizada.id) {
        setDetalheSelecionado(atualizada);
      }

      setEditItem(null);
      setSuccessFeedback(
        `Ocorrência #${atualizada.protocoloOs} atualizada com sucesso!`
      );

      if (Platform.OS !== 'web') {
        Alert.alert(
          'Ocorrência Atualizada!',
          `Os dados do chamado #${atualizada.protocoloOs} foram atualizados e sincronizados.`
        );
      }
    } catch (err: any) {
      setEditError(
        err?.message || 'Não foi possível salvar as alterações da ocorrência.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const requestCancelOcorrencia = (item: Ocorrencia) => {
    setActionError('');
    setSuccessFeedback('');
    if (item.status !== 'ABERTO') {
      const msg =
        'Apenas ocorrências com status "ABERTO" podem ser canceladas.';
      setActionError(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Cancelamento Indisponível', msg);
      }
      return;
    }

    if (Platform.OS !== 'web') {
      Alert.alert(
        'Cancelar Ordem de Serviço?',
        `Deseja realmente cancelar o chamado "${item.titulo}" (#${item.protocoloOs})? Esta ação não poderá ser desfeita.`,
        [
          { text: 'Voltar', style: 'cancel' },
          {
            text: 'Confirmar Cancelamento',
            style: 'destructive',
            onPress: async () => {
              setDeleting(true);
              try {
                await cancelarOcorrencia(item.id);
                if (detalheSelecionado?.id === item.id) {
                  setDetalheSelecionado(null);
                }
                setSuccessFeedback(
                  `Chamado #${item.protocoloOs} cancelado e removido.`
                );
              } catch (err: any) {
                setActionError(
                  err?.message || 'Não foi possível cancelar a ocorrência.'
                );
              } finally {
                setDeleting(false);
              }
            },
          },
        ]
      );
    } else {
      setConfirmDeleteItem(item);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteItem) return;
    setDeleting(true);
    setActionError('');
    try {
      await cancelarOcorrencia(confirmDeleteItem.id);
      if (detalheSelecionado?.id === confirmDeleteItem.id) {
        setDetalheSelecionado(null);
      }
      setSuccessFeedback(
        `Chamado #${confirmDeleteItem.protocoloOs} cancelado e removido.`
      );
      setConfirmDeleteItem(null);
    } catch (err: any) {
      setActionError(
        err?.message || 'Não foi possível cancelar a ocorrência.'
      );
    } finally {
      setDeleting(false);
    }
  };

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
        <Appbar.Content
          title={isGestor ? 'Gestão de Chamados' : 'Meus Chamados'}
          subtitle={
            isGestor
              ? 'Ordens de Serviço do Município'
              : 'Acompanhamento de Solicitações'
          }
        />
        <Chip
          compact
          mode="flat"
          style={{
            backgroundColor: isGestor
              ? theme.colors.secondaryContainer
              : theme.colors.primaryContainer,
            marginRight: spacing.xs,
          }}
          textStyle={{
            color: isGestor
              ? theme.colors.onSecondaryContainer
              : theme.colors.onPrimaryContainer,
            fontWeight: '700',
          }}
        >
          {baseList.length}
        </Chip>
        <IconButton
          icon={isDarkMode ? 'sunny-outline' : 'moon-outline'}
          iconColor={theme.colors.primary}
          onPress={toggleTheme}
          accessibilityLabel="Alternar entre modo claro e escuro"
        />
        <IconButton
          icon="log-out-outline"
          iconColor={theme.colors.error}
          onPress={signOut}
          accessibilityLabel="Sair da Conta"
        />
      </Appbar.Header>

      <Surface style={styles.container} elevation={0}>
        {isGestor && (
          <SegmentedButtons
            value={escopoGestor}
            onValueChange={(val) => setEscopoGestor(val as EscopoGestor)}
            style={styles.gestorSwitchRow}
            buttons={[
              {
                value: 'TODAS_OS',
                label: `Todas as OS (${ocorrencias.length})`,
                icon: 'briefcase-outline',
              },
              {
                value: 'MEUS_REGISTROS',
                label: `Meus (${minhasOcorrencias.length})`,
                icon: 'person-outline',
              },
            ]}
          />
        )}

        <TextInput
          mode="outlined"
          dense
          placeholder={
            isGestor
              ? 'Buscar por protocolo, solicitante, rua ou título...'
              : 'Buscar nos meus chamados por protocolo ou rua...'
          }
          value={busca}
          onChangeText={setBusca}
          style={[
            styles.searchInput,
            { backgroundColor: theme.colors.surface },
          ]}
          left={<TextInput.Icon icon="search-outline" />}
          right={
            busca ? (
              <TextInput.Icon
                icon="close-circle"
                onPress={() => setBusca('')}
              />
            ) : undefined
          }
        />

        {!!actionError && (
          <Surface
            elevation={0}
            style={[
              styles.feedbackBanner,
              { backgroundColor: theme.colors.errorContainer },
            ]}
          >
            <Ionicons
              name="alert-circle-outline"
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
              {actionError}
            </Text>
          </Surface>
        )}

        {!!successFeedback && (
          <Surface
            elevation={0}
            style={[
              styles.feedbackBanner,
              { backgroundColor: theme.colors.primaryContainer },
            ]}
          >
            <Ionicons
              name="checkmark-circle-outline"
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
              {successFeedback}
            </Text>
          </Surface>
        )}

        <FlatList
          data={listaFiltrada}
          keyExtractor={(item) => String(item.id)}
          refreshing={loading}
          onRefresh={refreshOcorrencias}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xxl },
          ]}
          renderItem={({ item }) => (
            <OcorrenciaCard
              ocorrencia={item}
              showActions
              onPress={() => setDetalheSelecionado(item)}
              onEdit={() => handleOpenEditModal(item)}
              onDelete={() => requestCancelOcorrencia(item)}
            />
          )}
          ListEmptyComponent={
            <Card
              mode="elevated"
              elevation={1}
              style={[
                styles.emptyCard,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <Card.Content style={styles.emptyCardContent}>
                <Avatar.Icon
                  size={64}
                  icon="folder-open-outline"
                  color={theme.colors.onPrimaryContainer}
                  style={{
                    backgroundColor: theme.colors.primaryContainer,
                    marginBottom: spacing.sm,
                  }}
                />
                <Text
                  variant="titleMedium"
                  style={{
                    color: theme.colors.onSurface,
                    fontWeight: '700',
                    textAlign: 'center',
                  }}
                >
                  Nenhuma ocorrência encontrada
                </Text>
                <Text
                  variant="bodyMedium"
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    textAlign: 'center',
                    marginTop: spacing.xs,
                  }}
                >
                  Você ainda não possui chamados registrados neste filtro.
                </Text>
                <PrimaryButton
                  title="Abrir Novo Chamado Agora"
                  icon="add-circle-outline"
                  onPress={() => navigation.navigate('CreateOcorrencia')}
                  style={{ marginTop: spacing.lg }}
                />
              </Card.Content>
            </Card>
          }
        />

        <Modal
          visible={!!detalheSelecionado}
          transparent
          animationType="slide"
          onRequestClose={() => setDetalheSelecionado(null)}
        >
          <Surface
            elevation={0}
            style={[
              styles.modalOverlay,
              { backgroundColor: theme.colors.backdrop },
            ]}
          >
            <Surface
              elevation={4}
              style={[
                styles.modalCard,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              {detalheSelecionado && (
                <ScrollView showsVerticalScrollIndicator={false}>
                  <Surface style={styles.modalHeader} elevation={0}>
                    <Surface
                      style={{ flex: 1, backgroundColor: 'transparent' }}
                      elevation={0}
                    >
                      <Text
                        variant="labelSmall"
                        style={{
                          color: theme.colors.primary,
                          fontWeight: '700',
                          letterSpacing: 0.6,
                        }}
                      >
                        ORDEM DE SERVIÇO #{detalheSelecionado.protocoloOs}
                      </Text>
                      <Text
                        variant="titleLarge"
                        style={{
                          color: theme.colors.onSurface,
                          fontWeight: '700',
                          marginTop: 2,
                        }}
                      >
                        {detalheSelecionado.titulo}
                      </Text>
                    </Surface>
                    <IconButton
                      icon="close"
                      mode="contained-tonal"
                      onPress={() => setDetalheSelecionado(null)}
                    />
                  </Surface>

                  {detalheSelecionado.fotoUrl && (
                    <Image
                      source={{ uri: detalheSelecionado.fotoUrl }}
                      style={styles.modalImage}
                    />
                  )}

                  <Surface style={styles.modalMetaGrid} elevation={0}>
                    <Card
                      mode="contained"
                      style={[
                        styles.modalMetaItem,
                        {
                          backgroundColor: getStatusColors(
                            theme,
                            detalheSelecionado.status
                          ).container,
                        },
                      ]}
                    >
                      <Card.Content style={styles.metaCardContent}>
                        <Text
                          variant="labelSmall"
                          style={{
                            color: getStatusColors(
                              theme,
                              detalheSelecionado.status
                            ).onContainer,
                            opacity: 0.85,
                          }}
                        >
                          STATUS ATUAL
                        </Text>
                        <Text
                          variant="titleSmall"
                          style={{
                            color: getStatusColors(
                              theme,
                              detalheSelecionado.status
                            ).onContainer,
                            fontWeight: '700',
                            marginTop: 2,
                          }}
                        >
                          {STATUS_META[detalheSelecionado.status].label}
                        </Text>
                      </Card.Content>
                    </Card>

                    <Card
                      mode="contained"
                      style={[
                        styles.modalMetaItem,
                        {
                          backgroundColor: getCriticidadeColors(
                            theme,
                            detalheSelecionado.criticidade
                          ).container,
                        },
                      ]}
                    >
                      <Card.Content style={styles.metaCardContent}>
                        <Text
                          variant="labelSmall"
                          style={{
                            color: getCriticidadeColors(
                              theme,
                              detalheSelecionado.criticidade
                            ).onContainer,
                            opacity: 0.85,
                          }}
                        >
                          CRITICIDADE & SLA
                        </Text>
                        <Text
                          variant="titleSmall"
                          style={{
                            color: getCriticidadeColors(
                              theme,
                              detalheSelecionado.criticidade
                            ).onContainer,
                            fontWeight: '700',
                            marginTop: 2,
                          }}
                        >
                          {
                            CRITICIDADE_META[detalheSelecionado.criticidade]
                              .label
                          }{' '}
                          •{' '}
                          {
                            CRITICIDADE_META[detalheSelecionado.criticidade]
                              .slaHoras
                          }
                        </Text>
                      </Card.Content>
                    </Card>
                  </Surface>

                  <Surface style={styles.detailBlock} elevation={0}>
                    <Text
                      variant="labelLarge"
                      style={{
                        color: theme.colors.onSurface,
                        fontWeight: '700',
                      }}
                    >
                      Solicitante do Chamado
                    </Text>
                    <Text
                      variant="bodyMedium"
                      style={{
                        color: theme.colors.onSurfaceVariant,
                        marginTop: 2,
                      }}
                    >
                      {detalheSelecionado.autorNome} (ID #
                      {detalheSelecionado.usuarioId})
                    </Text>
                  </Surface>

                  <Surface style={styles.detailBlock} elevation={0}>
                    <Text
                      variant="labelLarge"
                      style={{
                        color: theme.colors.onSurface,
                        fontWeight: '700',
                      }}
                    >
                      Categoria & Secretaria Designada
                    </Text>
                    <Text
                      variant="bodyMedium"
                      style={{
                        color: theme.colors.onSurfaceVariant,
                        marginTop: 2,
                      }}
                    >
                      {CATEGORIAS_META[detalheSelecionado.categoria].label} —{' '}
                      {detalheSelecionado.secretariaRecomendada}
                    </Text>
                  </Surface>

                  <Surface style={styles.detailBlock} elevation={0}>
                    <Text
                      variant="labelLarge"
                      style={{
                        color: theme.colors.onSurface,
                        fontWeight: '700',
                      }}
                    >
                      Descrição do Incidente
                    </Text>
                    <Text
                      variant="bodyMedium"
                      style={{
                        color: theme.colors.onSurfaceVariant,
                        marginTop: 2,
                      }}
                    >
                      {detalheSelecionado.descricao}
                    </Text>
                  </Surface>

                  <Surface style={styles.detailBlock} elevation={0}>
                    <Text
                      variant="labelLarge"
                      style={{
                        color: theme.colors.onSurface,
                        fontWeight: '700',
                      }}
                    >
                      Localização Georreferenciada
                    </Text>
                    <Text
                      variant="bodyMedium"
                      style={{
                        color: theme.colors.onSurfaceVariant,
                        marginTop: 2,
                      }}
                    >
                      {detalheSelecionado.enderecoReferencia}
                    </Text>
                    <Text
                      variant="labelSmall"
                      style={{
                        color: theme.colors.secondary,
                        marginTop: 4,
                      }}
                    >
                      Lat: {detalheSelecionado.latitude.toFixed(6)} | Lng:{' '}
                      {detalheSelecionado.longitude.toFixed(6)}
                    </Text>
                  </Surface>

                  {detalheSelecionado.parecerIa && (
                    <Card
                      mode="contained"
                      style={[
                        styles.aiDetailCard,
                        { backgroundColor: theme.colors.primaryContainer },
                      ]}
                    >
                      <Card.Content>
                        <Surface style={styles.aiHeaderRow} elevation={0}>
                          <Ionicons
                            name="hardware-chip-outline"
                            size={18}
                            color={theme.colors.onPrimaryContainer}
                          />
                          <Text
                            variant="titleSmall"
                            style={{
                              color: theme.colors.onPrimaryContainer,
                              fontWeight: '700',
                            }}
                          >
                            Parecer Técnico Spring AI (Google Gemini)
                          </Text>
                        </Surface>
                        <Text
                          variant="bodySmall"
                          style={{
                            color: theme.colors.onPrimaryContainer,
                            lineHeight: 19,
                          }}
                        >
                          {detalheSelecionado.parecerIa}
                        </Text>
                      </Card.Content>
                    </Card>
                  )}

                  <Divider style={{ marginVertical: spacing.sm }} />

                  <Surface style={styles.modalActions} elevation={0}>
                    <PrimaryButton
                      title={
                        isGestor
                          ? 'Despachar / Editar Ordem de Serviço'
                          : 'Editar Dados da Minha Ocorrência'
                      }
                      variant="primary"
                      icon="create-outline"
                      onPress={() => {
                        const target = detalheSelecionado;
                        setDetalheSelecionado(null);
                        handleOpenEditModal(target);
                      }}
                    />

                    {detalheSelecionado.status === 'ABERTO' && (
                      <PrimaryButton
                        title="Cancelar / Excluir Chamado"
                        variant="danger"
                        icon="trash-outline"
                        onPress={() => {
                          const target = detalheSelecionado;
                          setDetalheSelecionado(null);
                          requestCancelOcorrencia(target);
                        }}
                        style={{ marginTop: spacing.sm }}
                      />
                    )}

                    <PrimaryButton
                      title="Fechar Detalhes"
                      variant="outline"
                      onPress={() => setDetalheSelecionado(null)}
                      style={{ marginTop: spacing.sm }}
                    />
                  </Surface>
                </ScrollView>
              )}
            </Surface>
          </Surface>
        </Modal>

        <Modal
          visible={!!editItem}
          transparent
          animationType="slide"
          onRequestClose={() => setEditItem(null)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[
              styles.modalOverlay,
              { backgroundColor: theme.colors.backdrop },
            ]}
          >
            <Surface
              elevation={4}
              style={[
                styles.modalCard,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              {editItem && (
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <Surface style={styles.modalHeader} elevation={0}>
                    <Surface
                      style={{ flex: 1, backgroundColor: 'transparent' }}
                      elevation={0}
                    >
                      <Text
                        variant="labelSmall"
                        style={{
                          color: theme.colors.primary,
                          fontWeight: '700',
                          letterSpacing: 0.6,
                        }}
                      >
                        EDITAR CHAMADO #{editItem.protocoloOs}
                      </Text>
                      <Text
                        variant="titleLarge"
                        style={{
                          color: theme.colors.onSurface,
                          fontWeight: '700',
                          marginTop: 2,
                        }}
                      >
                        {isGestor
                          ? 'Despacho & Atualização de OS'
                          : 'Editar Minha Ocorrência'}
                      </Text>
                    </Surface>
                    <IconButton
                      icon="close"
                      mode="contained-tonal"
                      disabled={savingEdit}
                      onPress={() => setEditItem(null)}
                    />
                  </Surface>

                  {!!editError && (
                    <Surface
                      elevation={0}
                      style={[
                        styles.feedbackBanner,
                        { backgroundColor: theme.colors.errorContainer },
                      ]}
                    >
                      <Ionicons
                        name="alert-circle-outline"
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
                        {editError}
                      </Text>
                    </Surface>
                  )}

                  <Text
                    variant="labelLarge"
                    style={[
                      styles.editSectionLabel,
                      { color: theme.colors.onSurface },
                    ]}
                  >
                    Categoria do Incidente
                  </Text>
                  <Surface style={styles.editChipsWrap} elevation={0}>
                    {(
                      Object.keys(CATEGORIAS_META) as CategoriaOcorrencia[]
                    ).map((catKey) => {
                      const isSelected = editCategoria === catKey;
                      return (
                        <Chip
                          key={catKey}
                          selected={isSelected}
                          mode={isSelected ? 'flat' : 'outlined'}
                          icon={CATEGORIAS_META[catKey].icon}
                          onPress={() => setEditCategoria(catKey)}
                          style={
                            isSelected
                              ? {
                                  backgroundColor:
                                    theme.colors.primaryContainer,
                                }
                              : undefined
                          }
                          textStyle={{
                            color: isSelected
                              ? theme.colors.onPrimaryContainer
                              : theme.colors.onSurfaceVariant,
                            fontSize: 11.5,
                          }}
                        >
                          {CATEGORIAS_META[catKey].label}
                        </Chip>
                      );
                    })}
                  </Surface>

                  <Text
                    variant="labelLarge"
                    style={[
                      styles.editSectionLabel,
                      { color: theme.colors.onSurface },
                    ]}
                  >
                    Nível de Criticidade
                  </Text>
                  <Surface style={styles.editRowInline} elevation={0}>
                    {(
                      [
                        'CRITICA',
                        'ALTA',
                        'MEDIA',
                        'BAIXA',
                      ] as CriticidadeNivel[]
                    ).map((nivel) => {
                      const isSelected = editCriticidade === nivel;
                      const palette = getCriticidadeColors(theme, nivel);
                      return (
                        <Chip
                          key={nivel}
                          selected={isSelected}
                          mode={isSelected ? 'flat' : 'outlined'}
                          onPress={() => setEditCriticidade(nivel)}
                          style={[
                            styles.editSmallChip,
                            isSelected && {
                              backgroundColor: palette.container,
                            },
                          ]}
                          textStyle={{
                            color: isSelected
                              ? palette.onContainer
                              : theme.colors.onSurfaceVariant,
                            fontWeight: isSelected ? '700' : '500',
                            fontSize: 11,
                          }}
                        >
                          {CRITICIDADE_META[nivel].label}
                        </Chip>
                      );
                    })}
                  </Surface>

                  {isGestor && (
                    <>
                      <Text
                        variant="labelLarge"
                        style={[
                          styles.editSectionLabel,
                          { color: theme.colors.onSurface },
                        ]}
                      >
                        Status da Ordem de Serviço (Exclusivo Gestor Público)
                      </Text>
                      <Surface style={styles.editRowInline} elevation={0}>
                        {(
                          [
                            'ABERTO',
                            'EM_ANALISE',
                            'EM_EXECUCAO',
                            'CONCLUIDO',
                          ] as StatusOcorrencia[]
                        ).map((st) => {
                          const isSelected = editStatus === st;
                          const palette = getStatusColors(theme, st);
                          return (
                            <Chip
                              key={st}
                              selected={isSelected}
                              mode={isSelected ? 'flat' : 'outlined'}
                              onPress={() => setEditStatus(st)}
                              style={[
                                styles.editSmallChip,
                                isSelected && {
                                  backgroundColor: palette.container,
                                },
                              ]}
                              textStyle={{
                                color: isSelected
                                  ? palette.onContainer
                                  : theme.colors.onSurfaceVariant,
                                fontWeight: isSelected ? '700' : '500',
                                fontSize: 11,
                              }}
                            >
                              {STATUS_META[st].label}
                            </Chip>
                          );
                        })}
                      </Surface>
                    </>
                  )}

                  <CustomInput
                    label="Título da Ocorrência"
                    placeholder="Título resumido do problema"
                    icon="document-text-outline"
                    editable={!savingEdit}
                    value={editTitulo}
                    onChangeText={setEditTitulo}
                  />

                  <CustomInput
                    label="Descrição Detalhada"
                    placeholder="Descreva os detalhes atualizados..."
                    icon="chatbox-ellipses-outline"
                    multiline
                    numberOfLines={3}
                    editable={!savingEdit}
                    value={editDescricao}
                    onChangeText={setEditDescricao}
                  />

                  <CustomInput
                    label="Endereço de Referência"
                    placeholder="Rua, número e bairro"
                    icon="location-outline"
                    editable={!savingEdit}
                    value={editEndereco}
                    onChangeText={setEditEndereco}
                  />

                  <Surface style={styles.modalActions} elevation={0}>
                    <PrimaryButton
                      title="Salvar Alterações"
                      icon="checkmark-circle-outline"
                      loading={savingEdit}
                      disabled={savingEdit}
                      onPress={handleSaveEdit}
                    />
                    <PrimaryButton
                      title="Cancelar Edição"
                      variant="outline"
                      disabled={savingEdit}
                      onPress={() => setEditItem(null)}
                      style={{ marginTop: spacing.sm }}
                    />
                  </Surface>
                </ScrollView>
              )}
            </Surface>
          </KeyboardAvoidingView>
        </Modal>

        <Modal
          visible={!!confirmDeleteItem}
          transparent
          animationType="fade"
          onRequestClose={() => setConfirmDeleteItem(null)}
        >
          <Surface
            elevation={0}
            style={[
              styles.modalOverlayCenter,
              { backgroundColor: theme.colors.backdrop },
            ]}
          >
            <Card
              mode="elevated"
              elevation={4}
              style={[
                styles.confirmCard,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <Card.Content style={styles.confirmCardContent}>
                <Avatar.Icon
                  size={56}
                  icon="trash-outline"
                  color={theme.colors.onErrorContainer}
                  style={{
                    backgroundColor: theme.colors.errorContainer,
                    marginBottom: spacing.md,
                  }}
                />
                <Text
                  variant="titleLarge"
                  style={{
                    color: theme.colors.onSurface,
                    fontWeight: '700',
                    textAlign: 'center',
                  }}
                >
                  Cancelar Ordem de Serviço?
                </Text>
                <Text
                  variant="bodyMedium"
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    textAlign: 'center',
                    marginTop: spacing.sm,
                    marginBottom: spacing.xl,
                  }}
                >
                  Tem certeza que deseja cancelar e remover o chamado{' '}
                  <Text
                    variant="bodyMedium"
                    style={{ color: theme.colors.onSurface, fontWeight: '700' }}
                  >
                    "{confirmDeleteItem?.titulo}"
                  </Text>
                  ? Esta ação não poderá ser desfeita.
                </Text>

                <Surface style={styles.confirmButtonsRow} elevation={0}>
                  <PrimaryButton
                    title="Voltar"
                    variant="outline"
                    onPress={() => setConfirmDeleteItem(null)}
                    style={{ flex: 1 }}
                  />
                  <PrimaryButton
                    title="Confirmar Exclusão"
                    variant="danger"
                    loading={deleting}
                    onPress={handleConfirmDelete}
                    style={{ flex: 1 }}
                  />
                </Surface>
              </Card.Content>
            </Card>
          </Surface>
        </Modal>
      </Surface>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: 'transparent',
  },
  gestorSwitchRow: {
    marginBottom: spacing.sm + 2,
  },
  searchInput: {
    marginBottom: spacing.md,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  feedbackText: {
    flex: 1,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: spacing.xxxl,
  },
  emptyCard: {
    borderRadius: radius.xl,
    marginTop: spacing.xl,
  },
  emptyCardContent: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalOverlayCenter: {
    flex: 1,
    justifyContent: 'center',
  },
  modalCard: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  modalImage: {
    width: '100%',
    height: 180,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  modalMetaGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  modalMetaItem: {
    flex: 1,
    borderRadius: radius.md,
  },
  metaCardContent: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  detailBlock: {
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  aiDetailCard: {
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  aiHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
    backgroundColor: 'transparent',
  },
  editSectionLabel: {
    fontWeight: '700',
    marginBottom: spacing.xs + 2,
  },
  editChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  editRowInline: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  editSmallChip: {
    flexGrow: 1,
  },
  modalActions: {
    marginTop: spacing.xs,
    backgroundColor: 'transparent',
  },
  confirmCard: {
    margin: spacing.xl,
    borderRadius: radius.xl,
  },
  confirmCardContent: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  confirmButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
    backgroundColor: 'transparent',
  },
});
