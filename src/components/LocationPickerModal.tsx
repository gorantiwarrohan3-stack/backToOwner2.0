import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type LatLng } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DEFAULT_REGION, buildingName, listBuildings } from '@/data/repository';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { getMapStyle, sizes, spacing, useTheme } from '@/theme';
import { hasMapsKey } from '@/utils/mapsKey';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';
import { MapMarker } from './MapMarker';
import { PinMarker } from './PinMarker';

export interface LocationPickerModalProps {
  visible: boolean;
  buildingId?: string;
  pin?: LatLng;
  showsUserLocation: boolean;
  onClose: () => void;
  onSelectBuilding: (id: string) => void;
  onDropPin: (pin: LatLng) => void;
}

/** Full-screen map: tap a building, or tap anywhere to drop (and drag) a pin. */
export function LocationPickerModal(props: LocationPickerModalProps) {
  const { visible, buildingId, pin, showsUserLocation, onClose } = props;
  const reduceMotion = useReducedMotion();
  if (!visible || !hasMapsKey()) return null;
  return (
    <Modal visible animationType={reduceMotion ? 'none' : 'slide'} onRequestClose={onClose}>
      <Picker
        buildingId={buildingId}
        pin={pin}
        showsUserLocation={showsUserLocation}
        onClose={onClose}
        onSelectBuilding={props.onSelectBuilding}
        onDropPin={props.onDropPin}
      />
    </Modal>
  );
}

type PickerProps = Omit<LocationPickerModalProps, 'visible'>;

function Picker({
  buildingId,
  pin,
  showsUserLocation,
  onClose,
  onSelectBuilding,
  onDropPin,
}: PickerProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  // Edits stay local until "Use this spot".
  const [chosenBuilding, setChosenBuilding] = useState(buildingId);
  const [dropped, setDropped] = useState<LatLng | undefined>(pin);

  const drop = (c: LatLng) => {
    // A custom pin is not tied to any building.
    setDropped(c);
    setChosenBuilding(undefined);
  };
  const pickBuilding = (id: string) => {
    setDropped(undefined);
    setChosenBuilding(id);
  };
  const confirm = () => {
    if (dropped) onDropPin(dropped);
    else if (chosenBuilding) onSelectBuilding(chosenBuilding);
    onClose();
  };

  const hint = dropped
    ? 'Custom pin dropped. Drag it to adjust.'
    : chosenBuilding
      ? `${buildingName(chosenBuilding)} selected. Tap the map to drop a pin instead.`
      : 'Tap a building, or tap the map to drop a pin.';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        initialRegion={DEFAULT_REGION}
        customMapStyle={getMapStyle(isDark)}
        showsUserLocation={showsUserLocation}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        onPress={(e) => drop(e.nativeEvent.coordinate)}
      >
        {listBuildings().map((b) => (
          <MapMarker
            key={b.id}
            id={b.id}
            latitude={b.latitude}
            longitude={b.longitude}
            kind="building"
            label={b.name}
            highlighted={!dropped && b.id === chosenBuilding}
            onPressId={pickBuilding}
          />
        ))}
        {dropped ? (
          <Marker
            coordinate={dropped}
            draggable
            onDragEnd={(e) => drop(e.nativeEvent.coordinate)}
            accessibilityLabel="Dropped pin"
          >
            <PinMarker kind="drop" label="Dropped pin" />
          </Marker>
        ) : null}
      </MapView>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Close map"
        style={{
          position: 'absolute',
          top: insets.top + spacing.sm,
          left: spacing.screenX,
          width: sizes.touch,
          height: sizes.touch,
          borderRadius: sizes.touch / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <Icon name="x" size={22} />
      </Pressable>
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingLeft: insets.left,
          paddingRight: insets.right,
          backgroundColor: colors.surface,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: sizes.maxContentWidth,
            alignSelf: 'center',
            gap: spacing.md,
            padding: spacing.screenX,
            paddingBottom: insets.bottom + spacing.screenX,
          }}
        >
          <AppText variant="body">{hint}</AppText>
          <Button label="Use this spot" disabled={!chosenBuilding && !dropped} onPress={confirm} />
        </View>
      </View>
    </View>
  );
}
