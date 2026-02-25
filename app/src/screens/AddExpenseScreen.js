import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ScrollView, ActivityIndicator, Switch, TouchableOpacity } from 'react-native';
import client from '../api/client';
import useAuthStore from '../store/authStore';

export default function AddExpenseScreen({ route, navigation }) {
    const { groupId } = route.params;
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const currentUser = useAuthStore(state => state.user);

    useEffect(() => {
        fetchGroup();
    }, []);

    const fetchGroup = async () => {
        try {
            const res = await client.get(`/groups/${groupId}`);
            setGroup(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddExpense = async () => {
        if (!title || !amount) {
            Alert.alert('Error', 'Title and amount are required');
            return;
        }

        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            Alert.alert('Error', 'Invalid amount');
            return;
        }

        // Default to EQUAL split
        const memberCount = group.members.length;
        const splitAmount = numericAmount / memberCount;

        const splits = group.members.map(m => ({
            userId: m.userId,
            amount: parseFloat(splitAmount.toFixed(2))
        }));

        setSubmitting(true);
        try {
            await client.post('/expenses', {
                title,
                amount: numericAmount,
                category: 'Others',
                groupId: group.id,
                paidById: currentUser.id,
                splitType: 'EQUAL',
                splits
            });
            Alert.alert('Success', 'Expense added');
            navigation.goBack();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to add expense');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || !group) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Add Expense in {group.name}</Text>

            <TextInput
                style={styles.input}
                placeholder="What was this for? (e.g., Dinner)"
                value={title}
                onChangeText={setTitle}
            />
            <TextInput
                style={styles.input}
                placeholder="Total Amount"
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
            />

            <View style={styles.infoBox}>
                <Text style={styles.infoText}>Paid by: <Text style={{ fontWeight: 'bold' }}>You</Text></Text>
                <Text style={styles.infoText}>Split: <Text style={{ fontWeight: 'bold' }}>Equally</Text> among {group.members.length} members</Text>
            </View>

            {submitting ? (
                <ActivityIndicator size="large" color="tomato" />
            ) : (
                <Button title="Save Expense" onPress={handleAddExpense} color="tomato" />
            )}

            <View style={{ marginTop: 15 }}>
                <Button title="Cancel" onPress={() => navigation.goBack()} color="#888" />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', marginTop: 30 },
    input: {
        borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 15, marginBottom: 15, fontSize: 16
    },
    infoBox: {
        backgroundColor: '#f0f8ff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 20
    },
    infoText: { fontSize: 16, marginBottom: 5 }
});
