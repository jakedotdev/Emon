import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import useNotifications from './useNotifications';
import { useNavigation } from '@react-navigation/native';
import { Swipeable } from 'react-native-gesture-handler';

export default function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const { items, reload, markAsRead, dismiss, markAllAsRead, isRead } = useNotifications();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const onPressItem = useCallback(
    (item: any) => {
      // mark as read immediately so badge decreases
      markAsRead(item.id);
      switch (item.type) {
        case 'new_user_no_device': {
          const userId = item?.payload?.userId;
          navigation.navigate(
            'Main' as never,
            { screen: 'Users', params: { screen: 'UsersHome', params: { highlightUserId: userId } } } as never,
          );
          break;
        }
        case 'bug_report': {
          // No specific user context in payload; just open Reports tab to Reports list
          navigation.navigate('Main' as never, { screen: 'Reports', params: { screen: 'ReportsHome', params: { initialTab: 'reports' } } } as never);
          break;
        }
        case 'user_feedback': {
          const userId = item?.payload?.userId;
          navigation.navigate(
            'Main' as never,
            { screen: 'Reports', params: { screen: 'ReportsHome', params: { initialTab: 'feedback', highlightUserId: userId } } } as never,
          );
          break;
        }
        default:
          break;
      }
    },
    [navigation, markAsRead]
  );

  const formatDate = useCallback((ts: any) => {
    try {
      const d = ts?.toDate ? ts.toDate() : (typeof ts?.seconds === 'number' ? new Date(ts.seconds * 1000) : new Date());
      return d.toLocaleString();
    } catch {
      return '';
    }
  }, []);

  const onDeleteRequest = useCallback((id: string) => setConfirmId(id), []);
  const onConfirmDelete = useCallback(() => {
    if (confirmId) {
      dismiss(confirmId);
      setConfirmId(null);
    }
  }, [confirmId, dismiss]);
  const onCancelDelete = useCallback(() => setConfirmId(null), []);

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        refreshControl={<RefreshControl refreshing={false} onRefresh={reload} />}
        ItemSeparatorComponent={undefined}
        contentContainerStyle={{ padding: 12, paddingBottom: 24 }}
        ListEmptyComponent={() => (
          <View style={{ paddingVertical: 24, alignItems: 'center' }}>
            <Text style={{ color: '#6B7280' }}>No notifications</Text>
          </View>
        )}
        ListHeaderComponent={() => (
          items.length > 0 ? (
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 8 }}>
              <TouchableOpacity onPress={markAllAsRead} style={{ paddingHorizontal: 8, paddingVertical: 6 }}>
                <Text style={{ color: '#2563EB', fontWeight: '700' }}>Mark all as read</Text>
              </TouchableOpacity>
            </View>
          ) : null
        )}
        renderItem={({ item }) => {
          const read = isRead(item.id);
          const Card = (
            <View
            style={{
              backgroundColor: '#fff',
              borderRadius: 12,
              borderWidth: 1,
              borderColor: read ? '#E5E7EB' : '#D1D5DB',
              padding: 10,
              marginBottom: 10,
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 2 },
              elevation: 2,
              opacity: read ? 0.7 : 1,
            }}
          >
            <TouchableOpacity onPress={() => onPressItem(item)} activeOpacity={0.7}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  {/* Unread dot */}
                  {!read && (
                    <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: '#EF4444', marginBottom: 6 }} />
                  )}
                  <Text style={{ fontSize: 14, fontWeight: '800', color: '#111827' }} numberOfLines={2}>{item.title}</Text>
                  {item.subtitle ? (
                    <Text style={{ fontSize: 12, color: '#374151', marginTop: 4 }} numberOfLines={3}>{item.subtitle}</Text>
                  ) : null}
                  {/* Details line */}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, alignItems: 'center' }}>
                    {item.type === 'new_user_no_device' && (
                      <Text style={{ fontSize: 12, color: '#6B7280' }}>
                        User: {item?.payload?.name || item?.payload?.email || item?.payload?.userId}
                      </Text>
                    )}
                    {item.type === 'user_feedback' && (
                      <Text style={{ fontSize: 12, color: '#6B7280' }}>
                        From user: {item?.payload?.userId}
                      </Text>
                    )}
                    {item.type === 'bug_report' && (
                      <Text style={{ fontSize: 12, color: '#6B7280' }}>
                        Report ID: {item?.payload?.reportId}
                      </Text>
                    )}
                  </View>
                  {/* Timestamp */}
                  {item.createdAt ? (
                    <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 6 }}>Created: {formatDate(item.createdAt)}</Text>
                  ) : null}
                </View>
                {/* Inline type icon */}
                <View style={{ paddingLeft: 8 }}>
                  {item.type === 'new_user_no_device' && <Icon name="user" size={18} color="#6B7280" />}
                  {item.type === 'bug_report' && <Icon name="alert-circle" size={18} color="#DC2626" />}
                  {item.type === 'user_feedback' && <Icon name="message-circle" size={18} color="#6B7280" />}
                </View>
              </View>
            </TouchableOpacity>
            {/* Actions */}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8, gap: 16 }}>
              <TouchableOpacity onPress={() => onPressItem(item)}>
                <Text style={{ color: '#2563EB', fontWeight: '700' }}>View</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onDeleteRequest(item.id)}>
                <Text style={{ color: '#DC2626', fontWeight: '700' }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
          );

          return (
            <Swipeable
              renderRightActions={() => (
                <View style={{ justifyContent: 'center', alignItems: 'center', width: 88, marginLeft: 8 }}>
                  <TouchableOpacity
                    onPress={() => onDeleteRequest(item.id)}
                    style={{
                      backgroundColor: '#FEE2E2',
                      borderColor: '#DC2626',
                      borderWidth: 1,
                      paddingVertical: 12,
                      paddingHorizontal: 12,
                      borderRadius: 10,
                    }}
                  >
                    <Text style={{ color: '#DC2626', fontWeight: '800' }}>Delete</Text>
                  </TouchableOpacity>
                </View>
              )}
            >
              {Card}
            </Swipeable>
          );
        }}
      />
      {/* Confirm Delete Modal */}
      <Modal visible={!!confirmId} transparent animationType="fade" onRequestClose={onCancelDelete}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, width: '100%', maxWidth: 360 }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#111827' }}>Delete notification?</Text>
            <Text style={{ marginTop: 6, color: '#374151' }}>This will remove it from your list. This action cannot be undone.</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16, gap: 16 }}>
              <TouchableOpacity onPress={onCancelDelete}>
                <Text style={{ color: '#374151', fontWeight: '700' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onConfirmDelete}>
                <Text style={{ color: '#DC2626', fontWeight: '800' }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
