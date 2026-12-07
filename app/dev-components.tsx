import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import {
  AppText,
  Button,
  Card,
  ChatBubble,
  Chip,
  ClueRow,
  EmptyState,
  Icon,
  InfoBox,
  ItemRow,
  ItemThumb,
  LockBar,
  PinMarker,
  RadioRow,
  ScreenContainer,
  StatusTag,
  StepBar,
  StrengthBars,
  Switch,
  TimeChip,
  TopBar,
  UserWordsBox,
  WarnBox,
  useToast,
} from '@/components';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { gradients, spacing, useTheme } from '@/theme';

/** Dev-only showcase of every shared component. Hidden in release builds. */
export default function ComponentShowcase() {
  const { colors, isDark } = useTheme();
  const { breakpoint, width } = useBreakpoint();
  const toast = useToast();
  const [aiOn, setAiOn] = useState({ a: true, b: false });
  const [filter, setFilter] = useState('All');
  const [radio, setRadio] = useState('me');
  const [time, setTime] = useState('4:00pm');
  const [sw, setSw] = useState(true);

  const lock = gradients.lockScreen;

  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  return (
    <ScreenContainer
      scroll
      header={
        <TopBar
          title="Components"
          subtitle={`${isDark ? 'Dark' : 'Light'} · ${breakpoint} · ${Math.round(width)}dp`}
          leftIcon="arrow-left"
          onLeftPress={() => router.back()}
        />
      }
    >
      <StepBar done={2} />

      <AppText variant="display">Display 24</AppText>
      <AppText variant="title">Title 17</AppText>
      <AppText variant="heading">Heading 15</AppText>
      <AppText variant="body">Body 13.5 regular text.</AppText>
      <AppText variant="caption" muted>
        Caption 12 muted
      </AppText>
      <AppText variant="label" muted>
        Label
      </AppText>
      <AppText variant="code">4F7K</AppText>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Button label="Primary" flex />
        <Button label="Outline" variant="outline" flex />
        <Button label="Safe Zone" variant="safezone" icon="shield" flex />
        <Button label="Report Found" variant="found" icon="camera" flex />
        <Button label="Report Lost" variant="lost" icon="search" flex />
        <Button label="Loading" loading flex />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {['All', 'Lost', 'Found'].map((f) => (
          <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />
        ))}
        <Chip label="Different color" variant="reason" selected />
      </View>

      <Card dashedColor={colors.aiText}>
        <AppText variant="label" color={colors.aiText}>
          ✦ AI suggested from your photo
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Chip
            variant="ai"
            label="Earbuds"
            selected={aiOn.a}
            onPress={() => setAiOn((s) => ({ ...s, a: !s.a }))}
          />
          <Chip
            variant="ai"
            label="Soap"
            selected={aiOn.b}
            onPress={() => setAiOn((s) => ({ ...s, b: !s.b }))}
          />
        </View>
        <UserWordsBox>
          <AppText variant="body">AirPods case, small scratch on lid</AppText>
        </UserWordsBox>
      </Card>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <StatusTag status="found" />
        <StatusTag status="lost" />
      </View>
      <ItemRow
        title="White earbud case"
        status="found"
        category="Electronics"
        subtitle="Gordon Library · 2nd fl · 3h ago"
      />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <ItemThumb category="Keys" />
        <ItemThumb category="ID cards" />
        <ItemThumb category="Bottles" />
        <ItemThumb category="Books" />
      </View>

      <Card>
        <StrengthBars strength="strong" />
        <StrengthBars strength="possible" />
        <ClueRow
          state="ok"
          title="Same kind of item."
          detail="Photo shows a white earbud case"
          aiRead
        />
        <ClueRow state="unsure" title="Can't confirm sticker." detail="Not visible in the photo." />
      </Card>

      <WarnBox>AI matches can be wrong. Compare the photo yourself.</WarnBox>
      <InfoBox tone="ok" icon="info">
        Turn on location to auto-fill this, or pick a building.
      </InfoBox>
      <LockBar>Chat stays in the app. No phone numbers needed.</LockBar>

      <RadioRow label="With me" selected={radio === 'me'} onPress={() => setRadio('me')} />
      <RadioRow
        label="Handed to Library Service Desk"
        sub="Safe Zone — owner picks up there"
        selected={radio === 'desk'}
        onPress={() => setRadio('desk')}
        accent={colors.safeZoneText}
        trailing={<Icon name="shield" size={18} color={colors.safeZoneText} />}
      />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {['4:00pm', '6:00pm'].map((t) => (
          <TimeChip key={t} label={t} selected={time === t} onPress={() => setTime(t)} />
        ))}
        <TimeChip label="9:00pm" closed />
      </View>
      <Switch label="Blur names / ID numbers in photo" value={sw} onValueChange={setSw} />

      <ChatBubble from="finder" text="Desk is open till midnight." />
      <ChatBubble from="me" text="Thank you!!" />

      <View style={{ flexDirection: 'row', gap: spacing.lg, alignItems: 'center' }}>
        <PinMarker kind="found" />
        <PinMarker kind="lost" />
        <PinMarker kind="safezone" highlighted />
        <PinMarker kind="found" count={3} />
      </View>

      <LinearGradient
        colors={lock.colors}
        start={lock.start}
        end={lock.end}
        style={{
          height: 56,
          borderRadius: 10,
          justifyContent: 'center',
          paddingHorizontal: spacing.md,
        }}
      >
        <AppText variant="caption" color={colors.lockScreenText}>
          Lock-screen gradient token
        </AppText>
      </LinearGradient>

      <EmptyState message="No items match. Try another category." />
      <Button
        label="Show toast"
        variant="outline"
        onPress={() => toast.show('Not available in this prototype')}
      />
    </ScreenContainer>
  );
}
