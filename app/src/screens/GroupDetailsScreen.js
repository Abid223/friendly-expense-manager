import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import client from '../api/client';

export default function GroupDetailsScreen({ route, navigation }) {
    const { groupId } = route.params;
    const [group, setGroup] = useState(null);
    const [balances, setBalances] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchGroupDetails();
    }, []);

    const fetchGroupDetails = async () => {
        try {
            const [groupRes, balancesRes] = await Promise.all([
                client.get(`/groups/${groupId}`),
                client.get(`/groups/${groupId}/balances`)
            ]);
            setGroup(groupRes.data);
            setBalances(balancesRes.data.balances);
        } catch (error) {
            console.error('Error fetching group details:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderExpense = ({ item }) => (
        <View style={styles.expenseCard}>
            <View>
                <Text style={styles.expenseTitle}>{item.title}</Text>
                <Text style={styles.expenseMeta}>{item.paidBy.name} paid ${item.amount}</Text>
            </View>
            <View>
                <Text style={styles.expenseDate}>{new Date(item.date).toLocaleDateString()}</Text>
            </View>
        </View>
    );

    const renderBalance = ({ item, index }) => {
        const debtor = group.members.find(m => m.user.id === item.debtor)?.user.name || 'Unknown';
        const creditor = group.members.find(m => m.user.id === item.creditor)?.user.name || 'Unknown';

        // We only want the current user to settle their own debts
        // For demo purposes, we will let anyone click any debt to settle it to show the flow
        return (
            <TouchableOpacity
                style={styles.balanceRow}
                key={index}
                onPress={() => navigation.navigate('SettleUp', {
                    groupId: group.id,
                    payeeId: item.creditor,
                    payeeName: creditor,
                    defaultAmount: item.amount
                })}
            >
                <Text style={styles.balanceText}>
                    <Text style={{ fontWeight: 'bold' }}>{debtor}</Text> owes <Text style={{ fontWeight: 'bold' }}>{creditor}</Text> <Text style={{ color: 'tomato' }}>${item.amount.toFixed(2)}</Text>
                </Text>
            </TouchableOpacity>
        );
    };


    if (loading || !group) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>{'< Back'}</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{group.name}</Text>
                <View style={{ width: 60 }} />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Balances</Text>
                {balances.length === 0 ? (
                    <Text style={styles.emptyText}>All settled up!</Text>
                ) : (
                    balances.map((b, i) => renderBalance({ item: b, index: i }))
                )}
            </View>

            <Text style={[styles.sectionTitle, { marginHorizontal: 20 }]}>Expenses</Text>
            <FlatList
                data={group.expenses}
                keyExtractor={item => item.id}
                renderItem={renderExpense}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<Text style={styles.emptyText}>No expenses yet.</Text>}
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AddExpense', { groupId: group.id })}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 50,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#ddd'
    },
    headerTitle: { fontSize: 20, fontWeight: 'bold' },
    backBtn: { width: 60 },
    backBtnText: { color: '#007AFF', fontSize: 16 },
    section: {
        backgroundColor: '#fff',
        padding: 20,
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee'
    },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    balanceRow: { marginBottom: 10 },
    balanceText: { fontSize: 16 },
    list: { padding: 20, paddingBottom: 100 },
    expenseCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 3
    },
    expenseTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
    expenseMeta: { fontSize: 14, color: '#666' },
    expenseDate: { fontSize: 12, color: '#999' },
    emptyText: { color: '#888', fontStyle: 'italic' },
    fab: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'tomato',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    fabText: { fontSize: 30, color: '#fff', lineHeight: 35 }
});
