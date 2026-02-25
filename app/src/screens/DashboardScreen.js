import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import client from '../api/client';

export default function DashboardScreen() {
    const [balances, setBalances] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [netBalance, setNetBalance] = useState(0);

    const fetchBalances = async () => {
        setRefreshing(true);
        try {
            const meRes = await client.get('/users/me');
            const meId = meRes.data.id;

            const response = await client.get('/groups');
            const groups = response.data;

            let total = 0;
            let friendsMap = {};

            for (let group of groups) {
                const balRes = await client.get(`/groups/${group.id}/balances`);
                const groupBalances = balRes.data.balances;

                groupBalances.forEach(bal => {
                    if (bal.debtor === meId) {
                        total -= bal.amount;
                        if (!friendsMap[bal.creditor]) friendsMap[bal.creditor] = { id: bal.creditor, name: 'User ' + bal.creditor.substring(0, 4), balance: 0 };
                        friendsMap[bal.creditor].balance -= bal.amount;
                    } else if (bal.creditor === meId) {
                        total += bal.amount;
                        if (!friendsMap[bal.debtor]) friendsMap[bal.debtor] = { id: bal.debtor, name: 'User ' + bal.debtor.substring(0, 4), balance: 0 };
                        friendsMap[bal.debtor].balance += bal.amount;
                    }
                });
            }

            setNetBalance(total);

            const parsedBalances = Object.values(friendsMap).map(f => {
                if (f.balance > 0) {
                    return { id: f.id, name: f.name, owesMe: f.balance };
                } else if (f.balance < 0) {
                    return { id: f.id, name: f.name, iOwe: Math.abs(f.balance) };
                }
                return null;
            }).filter(Boolean);

            setBalances(parsedBalances);

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchBalances();
    }, []);

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchBalances} />}
        >
            <View style={styles.header}>
                <Text style={styles.title}>Dashboard</Text>
            </View>

            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Total Balance</Text>
                <Text style={[styles.balanceAmount, { color: netBalance >= 0 ? '#4CAF50' : '#F44336' }]}>
                    {netBalance >= 0 ? '+' : '-'}${Math.abs(netBalance).toFixed(2)}
                </Text>
                <Text style={styles.balanceSubtext}>
                    {netBalance >= 0 ? 'You are owed in total' : 'You owe in total'}
                </Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Friends Balances</Text>
                {balances.map(b => (
                    <View key={b.id} style={styles.friendRow}>
                        <Text style={styles.friendName}>{b.name}</Text>
                        {b.owesMe ? (
                            <Text style={styles.owesMeText}>Owes you ${b.owesMe.toFixed(2)}</Text>
                        ) : (
                            <Text style={styles.iOweText}>You owe ${b.iOwe.toFixed(2)}</Text>
                        )}
                    </View>
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        padding: 20,
        paddingTop: 50,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#ddd'
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    balanceCard: {
        margin: 20,
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    balanceLabel: {
        fontSize: 16,
        color: '#666',
        marginBottom: 5,
    },
    balanceAmount: {
        fontSize: 36,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    balanceSubtext: {
        fontSize: 14,
        color: '#999',
    },
    section: {
        marginHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333'
    },
    friendRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 15,
        paddingHorizontal: 15,
        backgroundColor: '#fff',
        borderRadius: 8,
        marginBottom: 10,
    },
    friendName: {
        fontSize: 16,
        fontWeight: '500',
    },
    owesMeText: {
        fontSize: 16,
        color: '#4CAF50',
        fontWeight: 'bold'
    },
    iOweText: {
        fontSize: 16,
        color: '#F44336',
        fontWeight: 'bold'
    }
});
