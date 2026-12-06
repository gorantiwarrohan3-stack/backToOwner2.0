import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  AppText,
  Button,
  ChatBubble,
  Chip,
  HomeButton,
  Icon,
  LockBar,
  ScreenContainer,
  TopBar,
  useToast,
} from '@/components';
import { useMatchDetail, useMessages } from '@/data/hooks';
import { repository } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useKeyboardVisible } from '@/hooks/useKeyboardVisible';
import { ChatPickupCard } from './ChatPickupCard';
import { useMatchId } from '@/screens/match/MatchScaffold';
import { radius, sizes, spacing, typography, useTheme } from '@/theme';
import { ownerCheckCaption } from '@/utils/match';
import { PHONE_NOTE, looksLikePhoneNumber } from '@/utils/chat';

const QUICK_REPLIES = ['On my way', 'Thanks!', 'Meet later?'] as const;

/** T2-4: in-app chat with the finder. No phone fields; phone-like text is never sent. */
export function ChatScreen() {
  const { colors } = useTheme();
  const go = useAppNavigation();
  const toast = useToast();
  const id = useMatchId();
  const { data: detail, loading } = useMatchDetail(id);
  const { data: messages } = useMessages(id);
  const listRef = useRef<FlatList>(null);
  const [text, setText] = useState('');
  const [showNote, setShowNote] = useState(false);
  // Keyboard open: the thread and the input get the room, so the extras step aside.
  const keyboardVisible = useKeyboardVisible();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;

  const status = detail?.match.status;

  // Opening the thread clears its unread dot.
  useEffect(() => {
    if (id) repository.markThreadRead(id).catch(() => undefined);
  }, [id]);

  // Chat only exists after the owner check.
  useEffect(() => {
    if (!id || !status) return;
    if (status === 'new' || status === 'verifying') {
      router.replace({ pathname: '/match/owner-check', params: { id } });
    } else if (status === 'dismissed') {
      router.dismissTo('/');
    }
  }, [id, status]);

  const send = useCallback(
    async (value: string) => {
      const trimmed = value.trim();
      if (!id || !trimmed) return;
      if (looksLikePhoneNumber(trimmed)) {
        setShowNote(true);
        return;
      }
      setShowNote(false);
      setText('');
      try {
        await repository.sendMessage(id, trimmed);
      } catch {
        toast.show("Couldn't send. Try again.");
      }
    },
    [id, toast],
  );

  const scrollToEnd = useCallback(() => listRef.current?.scrollToEnd({ animated: true }), []);

  const quickReplies = QUICK_REPLIES.map((q) => (
    <Chip key={q} label={q} accessibilityLabel={`Send: ${q}`} onPress={() => send(q)} />
  ));

  return (
    <ScreenContainer padded={false} keyboardAvoiding>
      <TopBar
        title="Finder · WPI verified ✓"
        compactTitle
        leftIcon="arrow-left"
        onLeftPress={() => router.back()}
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable
              onPress={() => go('menu')}
              accessibilityRole="button"
              accessibilityLabel="More options"
              hitSlop={8}
              style={{
                width: sizes.touch,
                height: sizes.touch,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="more-horizontal" size={22} color={colors.text} />
            </Pressable>
            <HomeButton />
          </View>
        }
      />
      {keyboardVisible ? null : <ChatPickupCard match={detail?.match} />}
      <LockBar>🔒 Chat stays in the app. No phone numbers needed.</LockBar>

      <FlatList
        ref={listRef}
        style={{ flex: 1 }}
        data={messages ?? []}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <ChatBubble from={item.from} text={item.text} />}
        ListHeaderComponent={
          <AppText
            variant="caption"
            muted
            style={{ textAlign: 'center', marginBottom: spacing.xs }}
          >
            {ownerCheckCaption(detail?.match.ownerCheck)}
          </AppText>
        }
        contentContainerStyle={{
          gap: spacing.sm,
          paddingHorizontal: spacing.screenX,
          paddingVertical: spacing.block,
        }}
        onContentSizeChange={scrollToEnd}
        onLayout={scrollToEnd}
        keyboardShouldPersistTaps="handled"
        accessibilityLabel="Chat messages"
      />

      <View
        style={{
          gap: spacing.sm,
          paddingHorizontal: spacing.screenX,
          paddingTop: spacing.sm,
          paddingBottom: spacing.sm,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          backgroundColor: colors.bg,
        }}
      >
        {keyboardVisible ? null : (
          <>
            <Button
              label="Set pickup spot & time"
              variant="safezone"
              icon="shield"
              disabled={loading || !id}
              onPress={() => go('matchPickupSpot', id)}
            />
            {/* Landscape: one scrolling row instead of a wrapping block, to save height. */}
            {landscape ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: spacing.sm }}
              >
                {quickReplies}
              </ScrollView>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                {quickReplies}
              </View>
            )}
          </>
        )}
        {showNote ? (
          <AppText
            variant="caption"
            color={colors.lostText}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            {PHONE_NOTE}
          </AppText>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <TextInput
            value={text}
            onChangeText={(v) => {
              setText(v);
              if (showNote) setShowNote(false);
            }}
            onSubmitEditing={() => send(text)}
            placeholder="Message"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Message"
            returnKeyType="send"
            style={[
              typography.body,
              {
                flex: 1,
                minHeight: sizes.touch,
                color: colors.text,
                paddingHorizontal: spacing.md,
                borderRadius: radius.pill,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.surface,
              },
            ]}
          />
          <Pressable
            onPress={() => send(text)}
            disabled={!text.trim()}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            accessibilityState={{ disabled: !text.trim() }}
            style={{
              width: sizes.touch,
              height: sizes.touch,
              borderRadius: sizes.touch / 2,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.brand.crimson,
              opacity: text.trim() ? 1 : 0.45,
            }}
          >
            <Icon name="send" size={20} color={colors.onBrand} />
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}
