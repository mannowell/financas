import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as DatabaseService from '../services/DatabaseService';

export default function TransactionDetailsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [transaction, setTransaction] = React.useState(null);

  React.useEffect(() => {
    loadTransaction();
  }, [route.params?.id]);

  const loadTransaction = async () => {
    try {
      const data = await DatabaseService.getTransactionById(route.params?.id);
      setTransaction(data);
    } catch (error) {
      console.error('Erro ao carregar transacao:', error);
    }
  };

  const handleDelete = () => {
    if (!transaction) return;
    const { Alert } = require('react-native');
    Alert.alert('Confirmar Exclusao', 'Tem certeza que deseja excluir esta transacao?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive', onPress: async () => {
          try {
            await DatabaseService.deleteTransaction(transaction.id);
            navigation.goBack();
          } catch (error) {
            console.error('Erro ao excluir transacao:', error);
          }
        }
      }
    ]);
  };

  const formatCurrency = (value, currency) => {
    return currency === 'EUR' ? `€ ${value.toFixed(2)}` : `R$ ${(value * transaction.exchange_rate).toFixed(2)}`;
  };

  if (!transaction) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>Transacao nao encontrada</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <View style={[styles.typeBadge, { backgroundColor: transaction.type === 'income' ? '#E8F5E9' : '#FFEBEE' }]}>
          <Ionicons
            name={transaction.type === 'income' ? 'arrow-down-circle' : 'arrow-up-circle'}
            size={24}
            color={transaction.type === 'income' ? '#4CAF50' : '#F44336'}
          />
          <Text style={[styles.typeText, { color: transaction.type === 'income' ? '#4CAF50' : '#F44336' }]}>
            {transaction.type === 'income' ? 'Receita' : 'Despesa'}
          </Text>
        </View>

        <Text style={styles.description}>{transaction.description}</Text>

        <View style={styles.amountSection}>
          <Text style={styles.amountLabel}>Valor</Text>
          <Text style={[styles.amountValue, { color: transaction.type === 'income' ? '#4CAF50' : '#F44336' }]}>
            {transaction.type === 'income' ? '+' : '-'} {formatCurrency(transaction.amount, 'EUR')}
          </Text>
          <Text style={styles.amountBRL}>{formatCurrency(transaction.amount, 'BRL')}</Text>
        </View>

        <View style={styles.detailsSection}>
          <View style={styles.detailRow}>
            <Ionicons name="pricetag-outline" size={18} color="#757575" />
            <Text style={styles.detailLabel}>Categoria</Text>
            <Text style={styles.detailValue}>{transaction.category}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="card-outline" size={18} color="#757575" />
            <Text style={styles.detailLabel}>Pagamento</Text>
            <Text style={styles.detailValue}>{transaction.payment_method}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={18} color="#757575" />
            <Text style={styles.detailLabel}>Data</Text>
            <Text style={styles.detailValue}>{transaction.date}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="swap-horizontal-outline" size={18} color="#757575" />
            <Text style={styles.detailLabel}>Taxa de Cambio</Text>
            <Text style={styles.detailValue}>€ 1 = R$ {transaction.exchange_rate?.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={handleDelete}
        >
          <Ionicons name="trash-outline" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', padding: 16 },
  emptyText: { fontSize: 16, color: '#757575', textAlign: 'center', marginTop: 50 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, marginBottom: 16 },
  typeBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, marginBottom: 16 },
  typeText: { fontSize: 14, fontWeight: '600', marginLeft: 6 },
  description: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  amountSection: { borderTopWidth: 1, borderTopColor: '#EEEEEE', paddingTop: 16, marginBottom: 16 },
  amountLabel: { fontSize: 12, color: '#757575', marginBottom: 4 },
  amountValue: { fontSize: 28, fontWeight: 'bold' },
  amountBRL: { fontSize: 16, color: '#757575', marginTop: 4 },
  detailsSection: { borderTopWidth: 1, borderTopColor: '#EEEEEE', paddingTop: 16 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  detailLabel: { flex: 1, marginLeft: 10, fontSize: 14, color: '#757575' },
  detailValue: { fontSize: 14, fontWeight: '500', color: '#333' },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 10, marginHorizontal: 4 },
  editButton: { backgroundColor: '#1E88E5' },
  deleteButton: { backgroundColor: '#F44336' },
  actionButtonText: { color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 8 },
});
