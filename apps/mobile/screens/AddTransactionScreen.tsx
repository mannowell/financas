import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, Switch } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as CurrencyService from '../services/CurrencyService';
import * as DatabaseService from '../services/DatabaseService';
import { format } from 'date-fns';

export default function AddTransactionScreen({ navigation, route }) {
  const editingItem = route.params?.transaction;
  const [description, setDescription] = useState(editingItem?.description || '');
  const [amount, setAmount] = useState(editingItem?.amount ? editingItem.amount.toString() : '');
  const [category, setCategory] = useState(editingItem?.category || 'Outros');
  const [paymentMethod, setPaymentMethod] = useState(editingItem?.payment_method || 'Debito');
  const [date, setDate] = useState(editingItem?.date ? new Date(editingItem.date) : new Date());
  const [isExpense, setIsExpense] = useState(editingItem?.type === 'expense' || true);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [exchangeRate, setExchangeRate] = useState(editingItem?.exchange_rate || 0);

  const categories = ['Mercado', 'Transporte', 'Moradia', 'Lazer', 'Saude', 'Educacao', 'Compras Online', 'Contas Fixas', 'Outros'];
  const paymentMethods = ['Debito', 'Cartao Virtual', 'Cartao Fisico', 'Transferencia Wise', 'Dinheiro', 'Outros'];

  useEffect(() => {
    const loadExchangeRate = async () => {
      try {
        const rate = await CurrencyService.getExchangeRate();
        setExchangeRate(rate);
      } catch (error) {
        Alert.alert('Erro', 'Nao foi possivel obter a taxa de cambio. Usando ultima taxa conhecida.');
        setExchangeRate(5.5);
      }
    };
    if (!editingItem?.exchange_rate) loadExchangeRate();
  }, []);

  const onDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(false);
    setDate(currentDate);
  };

  const saveTransaction = async () => {
    if (!description.trim()) { Alert.alert('Erro', 'Por favor, insira uma descricao'); return; }
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) { Alert.alert('Erro', 'Por favor, insira um valor valido'); return; }

    const transactionData = {
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      payment_method: paymentMethod,
      date: format(date, 'yyyy-MM-dd'),
      type: isExpense ? 'expense' : 'income',
      exchange_rate: exchangeRate,
      amount_brl: parseFloat(amount) * exchangeRate
    };

    try {
      if (editingItem) {
        await DatabaseService.updateTransaction(editingItem.id, transactionData);
        Alert.alert('Sucesso', 'Transacao atualizada com sucesso!');
      } else {
        await DatabaseService.addTransaction(transactionData);
        Alert.alert('Sucesso', 'Transacao adicionada com sucesso!');
      }
      navigation.goBack();
    } catch (error) {
      console.error('Erro ao salvar transacao:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao salvar a transacao.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{editingItem ? 'Editar Transacao' : 'Nova Transacao'}</Text>
      <View style={styles.switchContainer}>
        <Text style={styles.switchLabel}>Despesa</Text>
        <Switch value={!isExpense} onValueChange={(value) => setIsExpense(!value)} trackColor={{ false: '#FF6B6B', true: '#4CAF50' }} thumbColor={isExpense ? '#d32f2f' : '#388E3C'} />
        <Text style={styles.switchLabel}>Receita</Text>
      </View>
      <Text style={styles.label}>Descricao</Text>
      <TextInput style={styles.input} value={description} onChangeText={setDescription} placeholder="Insira uma descricao" />
      <Text style={styles.label}>Valor (EUR)</Text>
      <TextInput style={styles.input} value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="numeric" />
      {amount && !isNaN(parseFloat(amount)) && (
        <View style={styles.conversionContainer}>
          <Text style={styles.conversionLabel}>Valor em R$: {(parseFloat(amount) * exchangeRate).toFixed(2)}</Text>
          <Text style={styles.rateLabel}>Taxa: EUR1 = R${exchangeRate.toFixed(2)}</Text>
        </View>
      )}
      <Text style={styles.label}>Categoria</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={category} onValueChange={(itemValue) => setCategory(itemValue)} style={styles.picker}>
          {categories.map((cat, index) => (<Picker.Item key={index} label={cat} value={cat} />))}
        </Picker>
      </View>
      <Text style={styles.label}>Metodo de Pagamento</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={paymentMethod} onValueChange={(itemValue) => setPaymentMethod(itemValue)} style={styles.picker}>
          {paymentMethods.map((method, index) => (<Picker.Item key={index} label={method} value={method} />))}
        </Picker>
      </View>
      <Text style={styles.label}>Data</Text>
      <TouchableOpacity style={styles.datePickerButton} onPress={() => setShowDatePicker(true)}>
        <Text style={styles.dateText}>{format(date, 'dd/MM/yyyy')}</Text>
      </TouchableOpacity>
      {showDatePicker && <DateTimePicker value={date} mode="date" display="default" onChange={onDateChange} />}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={saveTransaction}>
          <Text style={styles.buttonText}>Salvar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center', color: '#2c3e50' },
  label: { fontSize: 16, marginBottom: 8, fontWeight: '600', color: '#2c3e50' },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 16, borderWidth: 1, borderColor: '#ddd' },
  pickerContainer: { backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginBottom: 16, overflow: 'hidden' },
  picker: { height: 50 },
  datePickerButton: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 16, borderWidth: 1, borderColor: '#ddd' },
  dateText: { fontSize: 16 },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 24, marginBottom: 32 },
  button: { flex: 1, padding: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center', margin: 4 },
  saveButton: { backgroundColor: '#4CAF50' },
  cancelButton: { backgroundColor: '#607D8B' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  switchContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  switchLabel: { fontSize: 16, marginHorizontal: 8, fontWeight: '600' },
  conversionContainer: { backgroundColor: '#e3f2fd', padding: 12, borderRadius: 8, marginBottom: 16 },
  conversionLabel: { fontSize: 16, fontWeight: 'bold', color: '#1565C0' },
  rateLabel: { fontSize: 14, color: '#546E7A', marginTop: 4 },
});
