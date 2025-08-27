import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { styles } from './styles/styles';
import DevicesList from './components/DevicesList';
import DevicesDataManager from './managers/DevicesDataManager';
import DevicesFilters from './components/DevicesFilters';
import AssignDeviceCard from './components/AssignDeviceCard';
import SearchResults from './components/SearchResults';
import AvailableDevicesSelector from './components/AvailableDevicesSelector';
import AddDeviceModal from './components/AddDeviceModal';
import DeviceDetailsModal from './components/DeviceDetailsModal';
import DeviceActionsModal from './components/DeviceActionsModal';
import EditDeviceNameModal from './components/EditDeviceNameModal';
import TransferDeviceModal from './components/TransferDeviceModal';

export default function DevicesScreen() {
  const manager = DevicesDataManager();
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [saving, setSaving] = useState(false);
  return (
    <View style={styles.container}>
      <View style={{ paddingHorizontal: 16 }}>
        <AssignDeviceCard onSearch={manager.searchUsers} />
        <SearchResults
          results={manager.userResults}
          loading={manager.searchingUsers}
          selectedUserId={manager.selectedUser?.id}
          onSelect={manager.selectUserForActivation}
          error={manager.assignError}
          query={manager.emailQuery}
          onClose={manager.closeSearchResults}
        />
        {manager.selectedUser && (
          <AvailableDevicesSelector
            devices={manager.availableDevices}
            selectedIds={manager.selectedDeviceIds}
            onToggle={manager.toggleSelectDevice}
            onActivate={manager.activateSelected}
            activating={manager.activating}
            selectedUser={manager.selectedUser}
            onClose={manager.closeAssignment}
          />
        )}
      </View>
      <DevicesFilters
        search={manager.search}
        setSearch={manager.setSearch}
        statusFilter={manager.statusFilter}
        setStatusFilter={manager.setStatusFilter}
        onlineFilter={manager.onlineFilter}
        setOnlineFilter={manager.setOnlineFilter}
        onPressAdd={() => setShowAdd(true)}
        usersWithoutDevicesCount={manager.usersWithoutDevicesCount}
        onPressShowUsersWithoutActivated={manager.showUsersWithoutActivated}
      />

      <DevicesList
        devices={manager.filteredDevices}
        loading={manager.loading}
        reload={manager.reload}
        onPress={(d) => { setSelected(d); setShowDetails(true); }}
        onMore={(d) => { setSelected(d); setShowActions(true); }}
      />
      <AddDeviceModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onSubmit={(serial, name) => manager.createDevice(serial, name)}
        creating={manager.creating}
      />

      <DeviceDetailsModal
        visible={showDetails}
        device={selected}
        onClose={() => setShowDetails(false)}
      />

      <DeviceActionsModal
        visible={showActions}
        device={selected}
        onClose={() => setShowActions(false)}
        onEdit={() => { setShowActions(false); setShowEdit(true); }}
        onDeactivate={() => {
          if (!selected) return;
          Alert.alert('Deactivate Device', 'Are you sure you want to deactivate this device?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Deactivate', style: 'destructive', onPress: async () => {
              setShowActions(false);
              await manager.deactivateDevice(selected.id);
            } },
          ]);
        }}
        onTransfer={() => { setShowActions(false); setShowTransfer(true); }}
        onUnregister={() => {
          if (!selected) return;
          Alert.alert('Unregister Device', 'This will permanently remove the device. Continue?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Unregister', style: 'destructive', onPress: async () => {
              setShowActions(false);
              await manager.unregisterDevice(selected.id);
              setSelected(null);
            } },
          ]);
        }}
      />

      <EditDeviceNameModal
        visible={showEdit}
        initialName={selected?.name}
        saving={saving}
        onClose={() => setShowEdit(false)}
        onSubmit={async (name) => {
          if (!selected) return;
          setSaving(true);
          try {
            await manager.renameDevice(selected.id, name || '');
            setShowEdit(false);
          } finally { setSaving(false); }
        }}
      />

      <TransferDeviceModal
        visible={showTransfer}
        saving={saving}
        onClose={() => setShowTransfer(false)}
        onSubmit={async (email) => {
          if (!selected) return;
          setSaving(true);
          try {
            await manager.transferDeviceByEmail(selected.id, email);
            setShowTransfer(false);
          } catch (e: any) {
            Alert.alert('Transfer failed', e?.message || 'Unable to transfer');
          } finally { setSaving(false); }
        }}
      />
    </View>
  );
}
