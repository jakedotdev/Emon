import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { UserProfile } from '../../../services/user/userService';

interface Props {
  profile: UserProfile;
  editedProfile: UserProfile;
  isEditing: boolean;
  onChange: (updated: UserProfile) => void;
  onPressTimezone: () => void;
}

const PersonalInfoSection: React.FC<Props> = ({ profile, editedProfile, isEditing, onChange, onPressTimezone }) => {
  const renderField = (
    label: string,
    value: string,
    key: keyof UserProfile,
    isEditable: boolean = true
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {isEditing && isEditable ? (
        <TextInput
          style={styles.input}
          value={(editedProfile[key] as string) || ''}
          onChangeText={(text) => onChange({ ...editedProfile, [key]: text } as UserProfile)}
          placeholder={label}
        />
      ) : (
        <Text style={styles.fieldValue}>{value}</Text>
      )}
    </View>
  );

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Personal Information</Text>
      {renderField('Full Name', profile.fullName, 'fullName')}
      {renderField('Email', profile.email, 'email', false)}
      {renderField('Phone', profile.phone, 'phone')}
      {renderField('Address', profile.address, 'address')}
      <TouchableOpacity accessibilityRole="button" style={[styles.input, { justifyContent: 'center' }]} onPress={onPressTimezone}>
        <Text style={{ color: '#333', fontSize: 16 }}>
          Preferred Timezone: {profile.preferredTimezone || 'Asia/Manila'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5B934E',
    marginBottom: 15,
  },
  fieldContainer: {
    marginBottom: 15,
  },
  fieldLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  fieldValue: {
    fontSize: 16,
    color: '#333',
    paddingVertical: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D3E6BF',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
});

export default PersonalInfoSection;
