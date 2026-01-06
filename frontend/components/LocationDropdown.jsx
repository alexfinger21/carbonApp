import React, { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Dropdown } from 'react-native-element-dropdown'
import DropShadow from 'react-native-drop-shadow'
import styles from '../styles/mainStyles'

/*
const animateFunc = ({ hasValue, index, isFocused }) => {
  Animated.parallel([
      Animated.timing(animationsColor[index], {
          useNativeDriver: false,
          toValue: isFocused ? 1 : 0,
          duration: 100,
      }),
      Animated.spring(animationsScale[index], {
          useNativeDriver: false,
          toValue: hasValue ? 0 : 1,
          duration: hasValue ? 50 : 50,
          speed: hasValue ? 20 : 50,
      }),
  ]).start()
}*/

const data = [
  { label: 'Adam A-500 (twin-piston)', value: '1' },
  { label: 'AERMACCHI MB-339 (single-jet)', value: '2' },
  { label: 'Aero L-39 Albatros (single-jet)', value: '3' },
  { label: 'Aero L-29 Delfin (single-jet)', value: '4' },
  { label: 'Item 5', value: '5' },
  { label: 'Item 6', value: '6' },
  { label: 'Item 7', value: '7' },
  { label: 'Item 8', value: '8' },
];

const LocationDropdown = ({title}) => {
  const [value, setValue] = useState(null);
  const [isFocus, setIsFocus] = useState(false);

  const renderLabel = () => {
    if (value || isFocus) {
      return (
        <Text style={[styles.label, isFocus && { color: 'blue' }]}>
          gang gang
        </Text>
      );
    }
    return null;
  };

  return (
    <View style={styles.dropdownContainer}>
      <DropShadow style={styles.formTextAreaShadow}>
        <Dropdown
          style={[styles.dropdownBox, isFocus && { borderColor: "#73A566" }]}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          inputSearchStyle={styles.inputSearchStyle}
          iconStyle={styles.iconStyle}
          data={data}
          search
          maxHeight={300}
          labelField="label"
          valueField="value"
          placeholder={!isFocus ? "Select " + title : '...'}
          searchPlaceholder="Search..."
          value={value}
          onFocus={() => setIsFocus(true)}
          onBlur={() => setIsFocus(false)}
          onChange={item => {
            setValue(item.value);
            setIsFocus(false);
          }}
          renderLeftIcon={() => (
            <Text>

            </Text>
          )}
        />
      </DropShadow>
    </View>
  );
};

export default LocationDropdown;
