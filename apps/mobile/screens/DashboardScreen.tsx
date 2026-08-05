import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, PieChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as CurrencyService from '../services/CurrencyService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const screenWidth = Dimensions.get('window').width;

export default function DashboardScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState({
    balanceEUR: 0, balanceBRL: 0, incomeEUR: 0, expenseEUR: 0, incomeBRL: 0, expenseBRL: 0
  });
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const categoryColors = [
    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
    '#FF9F40', '#8AC24A', '#EA80FC', '#00E676', '#FFA726'
  ];

  useFocusEffect(
    useCallback(() => { loadData(); }, [currentMonth])
  );

  const loadData = async () => {
    setLoading(true);
    setRefreshing(true);
    try {
      await Promise.all([
        loadSummary(),
        loadMonthlyData(),
        loadCategoryData()
      ]);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadSummary = async () => {
    try {
      const transactionsData = await AsyncStorage.getItem('transactions');
      const transactions = transactionsData ? JSON.parse(transactionsData) : [];
      const rate = await CurrencyService.getExchangeRate();

      let incomeEUR = 0, expenseEUR = 0;
      transactions.forEach(t => {
        if (t.type === 'income') incomeEUR += t.amount;
        else expenseEUR += t.amount;
      });

      setSummary({
        incomeEUR,
        expenseEUR,
        balanceEUR: incomeEUR - expenseEUR,
        incomeBRL: incomeEUR * rate,
        expenseBRL: expenseEUR * rate,
        balanceBRL: (incomeEUR - expenseEUR) * rate
      });
    } catch (error) {
      console.error('Erro ao carregar resumo:', error);
    }
  };

  const loadMonthlyData = async () => {
    try {
      const transactionsData = await AsyncStorage.getItem('transactions');
      const transactions = transactionsData ? JSON.parse(transactionsData) : [];
      const rate = await CurrencyService.getExchangeRate();

      const months = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const monthLabel = d.toLocaleDateString('pt-BR', { month: 'short' });

        let income = 0, expense = 0;
        transactions.forEach(t => {
          if (t.date && t.date.startsWith(monthKey)) {
            if (t.type === 'income') income += t.amount;
            else expense += t.amount;
          }
        });

        months.push({ label: monthLabel, income, expense, balance: income - expense });
      }

      setMonthlyData(months);
    } catch (error) {
      console.error('Erro ao carregar dados mensais:', error);
    }
  };

  const loadCategoryData = async () => {
    try {
      const transactionsData = await AsyncStorage.getItem('transactions');
      const transactions = transactionsData ? JSON.parse(transactionsData) : [];
      const now = new Date();
      const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

      const categoryMap = {};
      transactions.forEach(t => {
        if (t.date && t.date.startsWith(currentMonthKey) && t.type === 'expense') {
          if (!categoryMap[t.category]) categoryMap[t.category] = 0;
          categoryMap[t.category] += t.amount;
        }
      });

      const data = Object.entries(categoryMap).map(([name, amount], index) => ({
        name,
        amount,
        color: categoryColors[index % categoryColors.length],
        legendFontColor: '#7F7F7F',
        legendFontSize: 13,
      }));

      setCategoryData(data);
    } catch (error) {
      console.error('Erro ao carregar dados por categoria:', error);
    }
  };

  const formatCurrency = (value) => `€ ${Math.abs(value).toFixed(2)}`;
  const formatCurrencyBRL = (value) => `R$ ${Math.abs(value).toFixed(2)}`;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E88E5" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} />}
    >
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Saldo Total</Text>
        <Text style={[styles.summaryAmount, { color: summary.balanceEUR >= 0 ? '#4CAF50' : '#F44336' }]}>
          {summary.balanceEUR >= 0 ? '+' : '-'} {formatCurrency(summary.balanceEUR)}
        </Text>
        <Text style={styles.summaryAmountBRL}>
          {formatCurrencyBRL(summary.balanceBRL)}
        </Text>

        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Ionicons name="arrow-down-circle" size={24} color="#4CAF50" />
            <Text style={styles.summaryLabel}>Receitas</Text>
            <Text style={styles.incomeText}>{formatCurrency(summary.incomeEUR)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="arrow-up-circle" size={24} color="#F44336" />
            <Text style={styles.summaryLabel}>Despesas</Text>
            <Text style={styles.expenseText}>{formatCurrency(summary.expenseEUR)}</Text>
          </View>
        </View>
      </View>

      {monthlyData.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Evolucao Mensal</Text>
          <LineChart
            data={{
              labels: monthlyData.map(m => m.label),
              datasets: [
                { data: monthlyData.map(m => m.income), color: () => '#4CAF50', strokeWidth: 2 },
                { data: monthlyData.map(m => m.expense), color: () => '#F44336', strokeWidth: 2 },
              ],
              legend: ['Receitas', 'Despesas'],
            }}
            width={screenWidth - 48}
            height={220}
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(30, 136, 229, ${opacity})`,
              labelColor: () => '#757575',
              propsForDots: { r: '4', strokeWidth: '2', stroke: '#1E88E5' },
            }}
            bezier
            style={styles.chart}
          />
        </View>
      )}

      {categoryData.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Despesas por Categoria</Text>
          <PieChart
            data={categoryData}
            width={screenWidth - 48}
            height={220}
            chartConfig={{
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Transacoes')}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' },
  summaryCard: { backgroundColor: '#fff', margin: 16, marginBottom: 8, borderRadius: 12, padding: 20, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  summaryTitle: { fontSize: 14, color: '#757575', marginBottom: 4 },
  summaryAmount: { fontSize: 28, fontWeight: 'bold' },
  summaryAmountBRL: { fontSize: 16, color: '#757575', marginBottom: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: '#EEEEEE', paddingTop: 16 },
  summaryItem: { alignItems: 'center' },
  summaryLabel: { fontSize: 12, color: '#757575', marginTop: 4, marginBottom: 4 },
  incomeText: { fontSize: 16, fontWeight: '600', color: '#4CAF50' },
  expenseText: { fontSize: 16, fontWeight: '600', color: '#F44336' },
  chartCard: { backgroundColor: '#fff', margin: 16, marginBottom: 8, borderRadius: 12, padding: 16, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  chartTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  chart: { borderRadius: 8 },
  fab: { position: 'absolute', width: 56, height: 56, alignItems: 'center', justifyContent: 'center', right: 20, bottom: 20, backgroundColor: '#1E88E5', borderRadius: 28, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3 },
});
