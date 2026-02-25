import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import client from '../api/client';

export default function SettleUpScreen({ route, navigation }) {
    const { groupId, payeeId, payeeName, defaultAmount } = route.params;
    const [amount, setAmount] = useState(defaultAmount ? defaultAmount.toString() : '');
    const [loading, setLoading] = useState(false);

    const handleSettle = async () => {
        const numericAmount = parseFloat(amount);
        if (!numericAmount || numericAmount <= 0) {
            Alert.alert('Error', 'Please enter a valid amount');
            return;
        }

        setLoading(true);
        try {
            await client.post('/payments', {
                groupId,
                payeeId,
                amount: numericAmount,
                method: 'CASH'
            });
            Alert.alert('Success', `You paid ${payeeName} $${numericAmount.toFixed(2)}`);
            navigation.goBack();
        } catch (error) {
            console.error('Error settling up:', error);
            Alert.alert('Error', 'Failed to record payment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Settle Up with {payeeName}</Text>

            <View style={styles.inputContainer}>
                <Text style={styles.currency}>$</Text>
                <TextInput
                    style={styles.input}
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                    placeholder="0.00"
                    autoFocus
                />
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#4CAF50" />
            ) : (
                <Button title="Record Cash Payment" onPress={handleSettle} color="#4CAF50" />
            )}

            <View style={{ marginTop: 15 }}>
                <Button title="Cancel" onPress={() => navigation.goBack()} color="#888" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff', justifyContent: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 40
    },
    currency: { fontSize: 40, marginRight: 10, color: '#333' },
    input: {
        fontSize: 40,
        borderBottomWidth: 2,
        borderColor: '#4CAF50',
        minWidth: 100,
        textAlign: 'center'
    }
});
