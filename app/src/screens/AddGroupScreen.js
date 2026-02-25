import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import client from '../api/client';

export default function AddGroupScreen({ navigation }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCreate = async () => {
        if (!name) {
            Alert.alert('Error', 'Group name is required');
            return;
        }

        setLoading(true);
        try {
            await client.post('/groups', { name, description, currency: 'USD' });
            Alert.alert('Success', 'Group created successfully!');
            navigation.goBack();
        } catch (error) {
            console.error('Error creating group:', error);
            Alert.alert('Error', 'Failed to create group');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Create New Group</Text>

            <TextInput
                style={styles.input}
                placeholder="Group Name (e.g., Apartment)"
                value={name}
                onChangeText={setName}
            />
            <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Description (Optional)"
                value={description}
                onChangeText={setDescription}
                multiline
            />

            {loading ? (
                <ActivityIndicator size="large" color="tomato" />
            ) : (
                <Button title="Create Group" onPress={handleCreate} color="tomato" />
            )}

            <View style={{ marginTop: 10 }}>
                <Button title="Cancel" onPress={() => navigation.goBack()} color="#888" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff', justifyContent: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    input: {
        borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 15, marginBottom: 15, fontSize: 16
    },
    textArea: { height: 100, textAlignVertical: 'top' }
});
