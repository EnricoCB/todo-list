import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  FlatList, Keyboard, Alert, SafeAreaView 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

export default function App() {
  const [task, setTask] = useState('');
  const [taskItems, setTaskItems] = useState([]);
  const [editingKey, setEditingKey] = useState(null);

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    saveTasks(taskItems);
  }, [taskItems]);

  const saveTasks = async (items) => {
    try {
      await AsyncStorage.setItem('tasks_v1', JSON.stringify(items));
    } catch (e) {
      console.error("Erro ao salvar", e);
    }
  };

  const loadTasks = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem('tasks_v1');
      if (savedTasks) setTaskItems(JSON.parse(savedTasks));
    } catch (e) {
      console.error("Erro ao carregar", e);
    }
  };

  const handleAddOrUpdateTask = () => {
    if (task.trim().length === 0) {
      Alert.alert("Ops!", "Digite algo para adicionar na tarefa.");
      return;
    }

    if (editingKey) {
      const updatedTasks = taskItems.map(item => 
        item.key === editingKey ? { ...item, text: task } : item
      );
      setTaskItems(updatedTasks);
      setEditingKey(null); 
    } else {
      const newTask = { 
        key: Date.now().toString(), 
        text: task, 
        completed: false 
      };
      setTaskItems([...taskItems, newTask]);
    }
    
    setTask('');
    Keyboard.dismiss();
  };


  const toggleComplete = (key) => {
    const newTasks = taskItems.map(item => 
      item.key === key ? { ...item, completed: !item.completed } : item
    );
    setTaskItems(newTasks);
  };

  const startEditing = (item) => {
    setTask(item.text);
    setEditingKey(item.key);
  };

  const deleteTask = (key) => {
    Alert.alert(
      "Excluir Tarefa",
      "Tem certeza?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Sim, excluir", 
          onPress: () => {
            const filteredItems = taskItems.filter(item => item.key !== key);
            setTaskItems(filteredItems);
          }
        }
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <TouchableOpacity 
        style={styles.itemTextContainer} 
        onPress={() => toggleComplete(item.key)}
      >
        <MaterialIcons 
          name={item.completed ? "check-box" : "check-box-outline-blank"} 
          size={24} 
          color={item.completed ? "#00BFA6" : "#555"} 
        />
        <Text style={[
          styles.itemText, 
          item.completed && styles.itemTextCompleted 
        ]}>
          {item.text}
        </Text>
      </TouchableOpacity>

      <View style={styles.actions}>
        {/* Botão Editar */}
        <TouchableOpacity onPress={() => startEditing(item)} style={styles.actionBtn}>
          <MaterialIcons name="edit" size={24} color="#55BCF6" />
        </TouchableOpacity>
        {/* Botão Deletar */}
        <TouchableOpacity onPress={() => deleteTask(item.key)}>
          <MaterialIcons name="delete" size={24} color="#FF5C5C" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tasksWrapper}>
        <Text style={styles.sectionTitle}>Todo-list</Text>
        
        <FlatList
          data={taskItems}
          renderItem={renderItem}
          keyExtractor={item => item.key}
          style={styles.items}
          contentContainerStyle={{ paddingBottom: 100 }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Nenhuma tarefa por aqui...</Text>
          }
        />
      </View>

      <View style={styles.writeTaskWrapper}>
        <TextInput 
          style={styles.input} 
          placeholder={editingKey ? 'Editando tarefa...' : 'Nova tarefa'} 
          value={task} 
          onChangeText={text => setTask(text)} 
        />
        <TouchableOpacity onPress={handleAddOrUpdateTask}>
          <View style={[styles.addWrapper, editingKey && styles.editWrapper]}>
            <MaterialIcons 
              name={editingKey ? "save" : "add"} 
              size={30} 
              color="#FFF" 
            />
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  tasksWrapper: {
    paddingTop: 60,
    paddingHorizontal: 20,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#999',
    fontStyle: 'italic',
  },
  item: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
    elevation: 2, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itemTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  itemText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
  },
  itemTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#BBB',
  },
  actions: {
    flexDirection: 'row',
  },
  actionBtn: {
    marginLeft: 10,
  },
  writeTaskWrapper: {
    position: 'absolute',
    bottom: 30,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  input: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#FFF',
    borderRadius: 30,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    width: '80%',
    elevation: 5,
  },
  addWrapper: {
    width: 55,
    height: 55,
    backgroundColor: '#55BCF6',  
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  editWrapper: {
    backgroundColor: '#4CAF50', 
  },
});