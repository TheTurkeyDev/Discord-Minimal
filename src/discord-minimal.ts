



import WebSocket, { OPEN } from 'ws';
import events from 'events';
import { APIVersion, getGatewayBot } from './api/discord-api';
import { WebSocketData } from './api/websocket-data';
import {
    DiscordAPIError,
    DiscordApplicationCommandPermissions,
    DiscordChannel,
    DiscordChannelPinsUpdate,
    DiscordGatewayBotInfo,
    DiscordGiftCode,
    DiscordGuild,
    DiscordGuildMember,
    DiscordGuildMemberRemove,
    DiscordGuildMembersChunk,
    DiscordGuildMemberUpdate,
    DiscordGuildRoleDelete,
    DiscordGuildRoleUpsert,
    DiscordInteraction,
    DiscordMessage,
    DiscordMessageDelete,
    DiscordMessageDeleteBulk,
    DiscordMessageReactionAdd,
    DiscordMessageReactionRemove,
    DiscordMessageReactionRemoveAll,
    DiscordMessageReactionRemoveEmoji,
    DiscordPresence,
    DiscordReady,
    DiscordStageInstance,
    DiscordThreadListSync,
    DiscordUser,
} from './data-objects';
import { GatewayPayload, HeartBeatPayload, IdentifyPayload, ResumePayload } from './payloads';
import { DiscordMessageUpdate } from './data-objects/discord-message-update';
import { DiscordThreadMember } from './data-objects/discord-thread-member';
import { DiscordEntitlement } from './data-objects/discord-entitlement';
import { DiscordPremiumGuildSubscription } from './data-objects/discord-premium-guild-subscription';
import { DiscordGuildPowerupEntitlements } from './data-objects/discord-guild-powerup-entitlements';
import { DiscordGuildJoinRequestCreateUpdate } from './data-objects/discord-guild-join-request-create-update';
import { DiscordGuildJoinRequestDelete } from './data-objects/discord-guild-join-request-delete';
import { DiscordSoundboardSound } from './data-objects/discord-soundboard-sound';
import { DiscordSoundboardSoundDelete } from './data-objects/discord-soundboard-sound-delete';

type MessageEvent = {
    data: any;
    type: string;
    target: WebSocket;
};

type CloseEvent = {
    wasClean: boolean;
    code: number;
    reason: string;
    target: WebSocket;
};
/**
 * Main client for interacting with the Discord API
 * @interface DiscordMinimal
 */
export declare interface DiscordMinimal {
    /**
     * @event DiscordMinimal#debug
     */
    on(event: 'debug', listener: (message: string) => void): this;
    /**
     * @event DiscordMinimal#error
     */
    on(event: 'error', listener: (message: string) => void): this;

    /**
     * The ready event is dispatched when a client has completed the initial handshake with the gateway (for new sessions)
     * @event DiscordMinimal#ready
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#ready}
     */
    on(event: 'ready', listener: (ready: DiscordReady) => void): this;

    /**
     * The resumed event is dispatched when a client has sent a resume payload to the gateway (for resuming existing sessions).
     * @event DiscordMinimal#resumed
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#resumed}
     */
    on(event: 'resumed', listener: () => void): this;

    /**
     * @event DiscordMinimal#eventRaw
     */
    on(event: 'eventRaw', listener: (eventId: string, message: string) => void): this;

    /**
     * Sent when a message is created
     * @event DiscordMinimal#messageCreate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#message-create}
     */
    on(event: 'messageCreate', listener: (message: DiscordMessage) => void): this;

    /**
     * Sent when a message is updated. The inner payload is a message object with the same extra fields as MESSAGE_CREATE.
     * @event DiscordMinimal#messageUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#message-update}
     */
    on(event: 'messageUpdate', listener: (message: DiscordMessageUpdate) => void): this;

    /**
     * Sent when a message is deleted.
     * @event DiscordMinimal#messageDelete
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#message-delete}
     */
    on(event: 'messageDelete', listener: (message: DiscordMessageDelete) => void): this;

    /**
     * Sent when multiple messages are deleted at once.
     * @event DiscordMinimal#messageDeleteBulk
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#message-delete-bulk}
     */
    on(event: 'messageDeleteBulk', listener: (messages: DiscordMessageDeleteBulk) => void): this;

    /**
     * Sent when a user adds a reaction to a message.
     * @event DiscordMinimal#messageReactionAdd
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#message-reaction-add}
     */
    on(event: 'messageReactionAdd', listener: (messageReaction: DiscordMessageReactionAdd) => void): this;

    /**
     * Sent when a user removes a reaction from a message.
     * @event DiscordMinimal#messageReactionRemove
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#message-reaction-remove}
     */
    on(event: 'messageReactionRemove', listener: (messageReaction: DiscordMessageReactionRemove) => void): this;

    /**
     * Sent when a user explicitly removes all reactions from a message.
     * @event DiscordMinimal#messageReactionRemoveAll
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#message-reaction-remove-all}
     */
    on(event: 'messageReactionRemoveAll', listener: (messageReaction: DiscordMessageReactionRemoveAll) => void): this;

    /**
     * Sent when a bot removes all instances of a given emoji from the reactions of a message.
     * @event DiscordMinimal#messageReactionRemoveEmoji
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#message-reaction-remove-emoji}
     */
    on(event: 'messageReactionRemoveEmoji', listener: (msgReaction: DiscordMessageReactionRemoveEmoji) => void): this;

    /**
     * Sent when a user uses an Application Command or Message Component. Inner payload is an Interaction.
     * @event DiscordMinimal#interactionCreate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#interaction-create}
     */
    on(event: 'interactionCreate', listener: (interaction: DiscordInteraction) => void): this;

    /**
     * Idk how to describe this just read the documentation
     * @event DiscordMinimal#guildCreate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-create}
     */
    on(event: 'guildCreate', listener: (interaction: DiscordGuild) => void): this;

    /**
     * Sent when a guild becomes or was already unavailable due to an outage, or when the user leaves or is removed from a guild. 
     * The inner payload is an unavailable guild object. If the unavailable field is not set, the user was removed from the guild.
     * @event DiscordMinimal#guildDelete
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-delete}
     */
    on(event: 'guildDelete', listener: (interaction: DiscordGuild) => void): this;

    /**
     * Sent when a guild is updated. The inner payload is a guild object.
     * @event DiscordMinimal#guildUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-update}
     */
    on(event: 'guildUpdate', listener: (interaction: DiscordGuild) => void): this;

    /**
     * Sent when a new user joins a guild. The inner payload is a guild member object with an extra guild_id key
     * @event DiscordMinimal#guildMemberAdd
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-member-add}
     */
    on(event: 'guildMemberAdd', listener: (member: DiscordGuildMember) => void): this;

    /**
     * Sent in response to Guild Request Members. You can use the chunk_index and chunk_count to calculate how many chunks 
     * are left for your request.
     * @event DiscordMinimal#guildMemberChunk
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-members-chunk}
     */
    on(event: 'guildMembersChunk', listener: (member: DiscordGuildMembersChunk) => void): this;

    /**
     * Sent when a user is removed from a guild (leave/kick/ban).
     * @event DiscordMinimal#guildMemberRemove
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-member-remove}
     */
    on(event: 'guildMemberRemove', listener: (member: DiscordGuildMemberRemove) => void): this;

    /**
     * Sent when a guild member is updated. This will also fire when the user object of a guild member changes.
     * @event DiscordMinimal#guildMemberUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-member-update}
     */
    on(event: 'guildMemberUpdate', listener: (member: DiscordGuildMemberUpdate) => void): this;

    /**
     * Sent when a guild role is created.
     * @event DiscordMinimal#guildRoleCreate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-role-create}
     */
    on(event: 'guildRoleCreate', listener: (upsert: DiscordGuildRoleUpsert) => void): this;

    /**
     * Sent when a guild role is updated.
     * @event DiscordMinimal#guildRoleUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-role-update}
     */
    on(event: 'guildRoleUpdate', listener: (upsert: DiscordGuildRoleUpsert) => void): this;

    /**
     * Sent when a guild role is deleted.
     * @event DiscordMinimal#guildRoleDelete
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#guild-role-delete}
     */
    on(event: 'guildRoleDelete', listener: (upsert: DiscordGuildRoleDelete) => void): this;

    /**
     * Sent when a premium guild subscription is updated, meaning a user applied a boost or an existing boost was updated.
     * @event DiscordMinimal#guildAppliedBoostsUpdate
     * @see {@link https://docs.discord.food/topics/gateway-events#guild-applied-boosts-update}
     */
    on(event: 'guildAppliedBoostsUpdate', listener: (data: DiscordPremiumGuildSubscription) => void): this;

    /**
     * Sent when guild powerup entitlements are created.
     * @event DiscordMinimal#guildPowerupEntitlementsCreate
     * @see {@link https://docs.discord.food/topics/gateway-events#guild-powerup-entitlements-create}
     */
    on(event: 'guildPowerupEntitlementsCreate', listener: (data: DiscordGuildPowerupEntitlements) => void): this;

    /**
     * Sent when guild powerup entitlements are deleted.
     * @event DiscordMinimal#guildPowerupEntitlementsDelete
     * @see {@link https://docs.discord.food/topics/gateway-events#guild-powerup-entitlements-delete}
     */
    on(event: 'guildPowerupEntitlementsDelete', listener: (data: DiscordGuildPowerupEntitlements) => void): this;

    /**
     * Sent when a user creates a guild join request. Requires the KICK_MEMBERS permission for users other than the current user.
     * @event DiscordMinimal#guildJoinRequestCreate
     * @see {@link https://docs.discord.food/topics/gateway-events#guild-join-request-create}
     */
    on(event: 'guildJoinRequestCreate', listener: (data: DiscordGuildJoinRequestCreateUpdate) => void): this;

    /**
     * Sent when a guild join request is updated. Requires the KICK_MEMBERS permission for users other than the current user.
     * @event DiscordMinimal#guildJoinRequestUpdate
     * @see {@link https://docs.discord.food/topics/gateway-events#guild-join-request-update}
     */
    on(event: 'guildJoinRequestUpdate', listener: (data: DiscordGuildJoinRequestCreateUpdate) => void): this;

    /**
     * Sent when a guild join request is deleted. Requires the KICK_MEMBERS permission for users other than the current user.
     * @event DiscordMinimal#guildJoinRequestDelete
     * @see {@link https://docs.discord.food/topics/gateway-events#guild-join-request-delete}
     */
    on(event: 'guildJoinRequestDelete', listener: (data: DiscordGuildJoinRequestDelete) => void): this;

    /**
     * Sent when a guild soundboard sound is created.
     * @event DiscordMinimal#guildSoundboardSoundCreate
     * @see {@link https://discord.com/developers/docs/events/gateway-events#guild-soundboard-sound-create}
     */
    on(event: 'guildSoundboardSoundCreate', listener: (entitlement: DiscordSoundboardSound) => void): this;

    /**
     * Sent when a guild soundboard sound is updated.
     * @event DiscordMinimal#guildSoundboardSoundUpdate
     * @see {@link https://discord.com/developers/docs/events/gateway-events#guild-soundboard-sound-update}
     */
    on(event: 'guildSoundboardSoundUpdate', listener: (entitlement: DiscordSoundboardSound) => void): this;

    /**
     * Sent when a guild soundboard sound is deleted.
     * @event DiscordMinimal#guildSoundboardSoundDelete
     * @see {@link https://discord.com/developers/docs/events/gateway-events#guild-soundboard-sound-delete}
     */
    on(event: 'guildSoundboardSoundDelete', listener: (entitlement: DiscordSoundboardSound) => void): this;

    /**
     * Sent when a new guild channel is created, relevant to the current user. The inner payload is a channel object.
     * @event DiscordMinimal#channelCreate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#channel-create}
     */
    on(event: 'channelCreate', listener: (channel: DiscordChannel) => void): this;

    /**
     * Sent when a channel is updated. The inner payload is a channel object.
     * @event DiscordMinimal#channelUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#channel-update}
     */
    on(event: 'channelUpdate', listener: (channel: DiscordChannel) => void): this;

    /**
     * Sent when a channel relevant to the current user is deleted. The inner payload is a channel object.
     * @event DiscordMinimal#channelDelete
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#channel-delete}
     */
    on(event: 'channelDelete', listener: (channel: DiscordChannel) => void): this;

    /**
     * Sent when a message is pinned or unpinned in a text channel. This is not sent when a pinned message is deleted.
     * @event DiscordMinimal#channelPinsUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#channel-pins-update}
     */
    on(event: 'channelPinsUpdate', listener: (channelPinsUpdate: DiscordChannelPinsUpdate) => void): this;

    /**
     * APPLICATION_COMMAND_PERMISSIONS_UPDATE event, sent when an application command's permissions are updated. 
     * The inner payload is an application command permissions object.
     * @event DiscordMinimal#applicationCommandPermissionsUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#application-command-permissions-update}
     */
    on(
        event: 'applicationCommandPermissionsUpdate',
        listener: (permissionsUpdate: DiscordApplicationCommandPermissions) => void,
    ): this;

    /**
     * Sent when a Stage instance is created (i.e. the Stage is now "live"). Inner payload is a Stage instance
     * @event DiscordMinimal#stageInstanceCreate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#stage-instance-create}
     */
    on(event: 'stageInstanceCreate', listener: (stageInstance: DiscordStageInstance) => void): this;

    /**
     * Sent when a Stage instance has been deleted (i.e. the Stage has been closed). Inner payload is a Stage instance
     * @event DiscordMinimal#stageInstanceDelete
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#stage-instance-delete}
     */
    on(event: 'stageInstanceDelete', listener: (stageInstance: DiscordStageInstance) => void): this;

    /**
     * Sent when a Stage instance has been updated. Inner payload is a Stage instance
     * @event DiscordMinimal#stageInstanceUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#stage-instance-update}
     */
    on(event: 'stageInstanceUpdate', listener: (stageInstance: DiscordStageInstance) => void): this;

    /**
     * Sent when the current user gains access to a channel.
     * @event DiscordMinimal#threadListSync
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#thread-list-sync}
     */
    on(event: 'threadListSync', listener: (threadListSync: DiscordThreadListSync) => void): this;

    /**
     * Sent when a thread is created, relevant to the current user, or when the current user is added to a thread. 
     * The inner payload is a channel object.
     * @event DiscordMinimal#threadCreate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#thread-create}
     */
    on(event: 'threadCreate', listener: (channel: DiscordChannel) => void): this;

    /**
     * Sent when a thread relevant to the current user is deleted. The inner payload is a subset of the channel object, 
     * containing just the id, guild_id, parent_id, and type fields.
     * @event DiscordMinimal#threadDelete
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#thread-delete}
     */
    on(event: 'threadDelete', listener: (channel: DiscordChannel) => void): this;

    /**
     * Sent when a thread is created, relevant to the current user, or when the current user is added to a thread. 
     * The inner payload is a channel object.
     * @event DiscordMinimal#threadUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#thread-update}
     */
    on(event: 'threadUpdate', listener: (channel: DiscordChannel) => void): this;

    /**
     * Sent when the thread member object for the current user is updated. The inner payload is a thread member 
     * object with an extra guild_id field
     * @event DiscordMinimal#threadMemberUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#thread-member-update}
     */
    on(event: 'threadMemberUpdate', listener: (threadMember: DiscordThreadMember) => void): this;

    /**
     * Sent when properties about the user change. Inner payload is a user object.
     * @event DiscordMinimal#userUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#user-update}
     */
    on(event: 'userUpdate', listener: (user: DiscordUser) => void): this;

    /**
     * Sent when a user's presence or info, such as name or avatar, is updated.
     * @event DiscordMinimal#presenceUpdate
     * @see {@link https://discord.com/developers/docs/topics/gateway-events#presence-update}
     */
    on(event: 'presenceUpdate', listener: (presence: DiscordPresence) => void): this;

    /**
     * Fires when a user subscribes to a SKU. Contains an entitlement object.
     * @event DiscordMinimal#entitlementCreate
     * @see {@link https://discord.com/developers/docs/monetization/entitlements#new-entitlement}
     */
    on(event: 'entitlementCreate', listener: (entitlement: DiscordEntitlement) => void): this;

    /**
     * Fires when a user's subscription renews for the next billing period. The ends_at field will have an updated 
     * value with the new expiration date.
     * @event DiscordMinimal#entitlementUpdate
     * @see {@link https://discord.com/developers/docs/monetization/entitlements#updated-entitlement}
     */
    on(event: 'entitlementUpdate', listener: (entitlement: DiscordEntitlement) => void): this;

    /**
     * Fires when a user's entitlement is deleted. Entitlement deletions are infrequent.
     * @event DiscordMinimal#entitlementDelete
     * @see {@link https://discord.com/developers/docs/monetization/entitlements#deleted-entitlement}
     */
    on(event: 'entitlementDelete', listener: (entitlement: DiscordEntitlement) => void): this;

    /**
     * Sent when the user creates a gift code.
     * @event DiscordMinimal#giftCodeCreate
     * @see {@link https://docs.discord.food/topics/gateway-events#gift-code-create}
     */
    on(event: 'giftCodeCreate', listener: (entitlement: DiscordGiftCode) => void): this;

    /**
     * Sent when a gift code is updated, either by the user or in a channel the user can see.
     * @event DiscordMinimal#giftCodeUpdate
     * @see {@link https://docs.discord.food/topics/gateway-events#gift-code-update}
     */
    on(event: 'giftCodeUpdate', listener: (entitlement: DiscordGiftCode) => void): this;

    on(event: string, listener: () => void): this;
}

type Events = {
    [type: string]: {
        eventId: string;
        dataMap: (data: any) => any;
    };
};
const EVENTS_MAP: Events = {};
function addEvent(type: string, eventId: string, dataMap: (data: any) => any) {
    EVENTS_MAP[type] = { eventId, dataMap };
}

addEvent('MESSAGE_CREATE', 'messageCreate', DiscordMessage.fromJson);
addEvent('MESSAGE_UPDATE', 'messageUpdate', DiscordMessageUpdate.fromJson);
addEvent('MESSAGE_DELETE', 'messageDelete', DiscordMessageDelete.fromJson);
addEvent('MESSAGE_DELETE_BULK', 'messageDeleteBulk', DiscordMessageDeleteBulk.fromJson);
addEvent('MESSAGE_REACTION_ADD', 'messageReactionAdd', DiscordMessageReactionAdd.fromJson);
addEvent('MESSAGE_REACTION_REMOVE', 'messageReactionRemove', DiscordMessageReactionRemove.fromJson);
addEvent('MESSAGE_REACTION_REMOVE_ALL', 'messageReactionRemoveAll', DiscordMessageReactionRemoveAll.fromJson);
addEvent('MESSAGE_REACTION_REMOVE_EMOJI', 'messageReactionRemoveEmoji', DiscordMessageReactionRemoveEmoji.fromJson);
addEvent('INTERACTION_CREATE', 'interactionCreate', DiscordInteraction.fromJson);
addEvent('GUILD_CREATE', 'guildCreate', DiscordGuild.fromJson);
addEvent('GUILD_DELETE', 'guildDelete', DiscordGuild.fromJson);
addEvent('GUILD_UPDATE', 'guildUpdate', DiscordGuild.fromJson);
addEvent('GUILD_MEMBER_ADD', 'guildMemberAdd', DiscordGuildMember.fromJson);
addEvent('GUILD_MEMBER_REMOVE', 'guildMemberRemove', DiscordGuildMemberRemove.fromJson);
addEvent('GUILD_MEMBER_UPDATE', 'guildMemberUpdate', DiscordGuildMemberUpdate.fromJson);
addEvent('GUILD_MEMBERS_CHUNK', 'guildMembersChunk', DiscordGuildMembersChunk.fromJson);
addEvent('GUILD_ROLE_CREATE', 'guildRoleCreate', DiscordGuildRoleUpsert.fromJson);
addEvent('GUILD_ROLE_UPDATE', 'guildRoleUpdate', DiscordGuildRoleUpsert.fromJson);
addEvent('GUILD_ROLE_DELETE', 'guildRoleDelete', DiscordGuildRoleDelete.fromJson);
addEvent('GUILD_APPLIED_BOOSTS_UPDATE', 'guildAppliedBoostsUpdate', DiscordPremiumGuildSubscription.fromJson);
addEvent('GUILD_POWERUP_ENTITLEMENTS_CREATE', 'guildPowerupEntitlementsCreate', DiscordGuildPowerupEntitlements.fromJson);
addEvent('GUILD_POWERUP_ENTITLEMENTS_DELETE', 'guildPowerupEntitlementsDelete', DiscordGuildPowerupEntitlements.fromJson);
addEvent('GUILD_JOIN_REQUEST_CREATE', 'guildJoinRequestCreate', DiscordGuildJoinRequestCreateUpdate.fromJson);
addEvent('GUILD_JOIN_REQUEST_UPDATE', 'guildJoinRequestUpdate', DiscordGuildJoinRequestCreateUpdate.fromJson);
addEvent('GUILD_JOIN_REQUEST_DELETE', 'guildJoinRequestDelete', DiscordGuildJoinRequestDelete.fromJson);
addEvent('CHANNEL_CREATE', 'channelCreate', DiscordChannel.fromJson);
addEvent('CHANNEL_UPDATE', 'channelUpdate', DiscordChannel.fromJson);
addEvent('CHANNEL_DELETE', 'channelDelete', DiscordChannel.fromJson);
addEvent('CHANNEL_PINS_UPDATE', 'channelPinsUpdate', DiscordChannelPinsUpdate.fromJson);
addEvent('APPLICATION_COMMAND_PERMISSIONS_UPDATE', 'applicationCommandPermissionsUpdate',
    DiscordApplicationCommandPermissions.fromJson,
);
addEvent('STAGE_INSTANCE_CREATE', 'stageInstanceCreate', DiscordStageInstance.fromJson);
addEvent('STAGE_INSTANCE_DELETE', 'stageInstanceDelete', DiscordStageInstance.fromJson);
addEvent('STAGE_INSTANCE_UPDATE', 'stageInstanceUpdate', DiscordStageInstance.fromJson);
addEvent('THREAD_LIST_SYNC', 'threadListSync', DiscordThreadListSync.fromJson);
addEvent('THREAD_CREATE', 'threadCreate', DiscordChannel.fromJson);
addEvent('THREAD_DELETE', 'threadDelete', DiscordChannel.fromJson);
addEvent('THREAD_UPDATE', 'threadUpdate', DiscordChannel.fromJson);
addEvent('THREAD_MEMBER_UPDATE', 'threadMemberUpdate', DiscordThreadMember.fromJson);
addEvent('USER_UPDATE', 'userUpdate', DiscordUser.fromJson);
addEvent('PRESENCE_UPDATE', 'presenceUpdate', DiscordPresence.fromJson);
addEvent('ENTITLEMENT_CREATE', 'entitlementCreate', DiscordEntitlement.fromJson);
addEvent('ENTITLEMENT_UPDATE', 'entitlementUpdate', DiscordEntitlement.fromJson);
addEvent('ENTITLEMENT_DELETE', 'entitlementDelete', DiscordEntitlement.fromJson);
addEvent('GUILD_SOUNDBOARD_SOUND_CREATE', 'guildSoundboardSoundCreate', DiscordSoundboardSound.fromJson);
addEvent('GUILD_SOUNDBOARD_SOUND_UPDATE', 'guildSoundboardSoundUpdate', DiscordSoundboardSound.fromJson);
addEvent('GUILD_SOUNDBOARD_SOUND_DELETE', 'guildSoundboardSoundDelete', DiscordSoundboardSoundDelete.fromJson);
addEvent('GIFT_CODE_CREATE', 'giftCodeCreate', DiscordGiftCode.fromJson);
addEvent('GIFT_CODE_UPDATE', 'giftCodeUpdate', DiscordGiftCode.fromJson);


export class DiscordMinimal extends events.EventEmitter {
    private websocket: WebSocketData[] = [];
    private heartbeats: {
        timer?: NodeJS.Timeout
        lastSend: Date,
        lastReceive: Date,
    }[] = [];
    // This should probably be done better...
    // Probably switch to some sort of Request Builder
    public static token?: string;

    private intents: number;
    private shards = 1;
    private gatewayUrl?: string;
    private loginInterval?: NodeJS.Timeout;
    private loginGeneration = 0;

    constructor(intents: number[]) {
        super();
        this.intents = intents.reduce((sum, a) => sum + a, 0);
    }

    public async login(token: string) {
        DiscordMinimal.token = token;
        const generation = ++this.loginGeneration;

        if (this.loginInterval) {
            clearInterval(this.loginInterval);
            this.loginInterval = undefined;
        }

        const gatewayInfo = await this.getGatewayInfoWithRetry(generation);
        if (!gatewayInfo || generation !== this.loginGeneration)
            return;

        this.gatewayUrl = gatewayInfo.url;
        this.shards = gatewayInfo.shards;

        this.loginInterval = setInterval(() => {
            const startIndex = this.websocket.length;
            const max = Math.min(
                gatewayInfo.session_start_limit.max_concurrency,
                this.shards - startIndex,
            );

            for (let i = 0; i < max; i++)
                this.initGatewaySocket(gatewayInfo.url, startIndex + i);

            if (this.websocket.length === this.shards) {
                clearInterval(this.loginInterval);
                this.loginInterval = undefined;
            }
        }, 7000);
    }

    // Single attempt. Logs failures, records the URL on success.
    private async tryFetchGatewayInfo(): Promise<DiscordGatewayBotInfo | undefined> {
        try {
            const info = await getGatewayBot();
            if (info.url && info.shards) {
                this.gatewayUrl = info.url;
                return info;
            }
            this.error('getGatewayInfo returned no gateway URL');
        } catch (e) {
            this.error(`getGatewayInfo failed: ${e instanceof DiscordAPIError ? `${e.code}: ${e.message}` : e}`);
        }
        return undefined;
    }

    private async getGatewayUrl(): Promise<string | undefined> {
        return (await this.tryFetchGatewayInfo())?.url ?? this.gatewayUrl;
    }

    private async getGatewayInfoWithRetry(generation: number): Promise<DiscordGatewayBotInfo | undefined> {
        for (let attempt = 0; ; attempt++) {
            const info = await this.tryFetchGatewayInfo();
            if (info)
                return info;
            const delay = Math.min(1000 * 2 ** attempt, 60000) * (0.5 + Math.random() / 2);
            await new Promise(resolve => setTimeout(resolve, delay));
            if (generation !== this.loginGeneration)
                return undefined;
        }
    }

    private initGatewaySocket(gatewayUrl: string, shardId: number) {
        const wsd = new WebSocketData(shardId);
        this.websocket[shardId] = wsd;
        this.createSocket(wsd, gatewayUrl);
    }

    private createSocket(wsd: WebSocketData, url: string) {
        let ws: WebSocket;
        try {
            ws = new WebSocket(`${url}/?v=${APIVersion}&encoding=json`);
        } catch (e) {
            this.error(`Gateway socket creation failed: ${e}`);
            this.scheduleReconnect(wsd, false);
            return;
        }
        wsd.ws = ws;
        ws.addEventListener('message', (event: MessageEvent) => this.onMessage(wsd, event, wsd.shard));
        ws.addEventListener('open', (event: any) => this.onOpen(event, wsd.shard));
        ws.addEventListener('close', (event: CloseEvent) => this.onClose(event, wsd.shard));
        ws.addEventListener('error', (error: WebSocket.ErrorEvent) => this.error(`WebSocket Error! ${error.message}`));
    }

    private scheduleReconnect(wsd: WebSocketData, tryResume: boolean) {
        if (wsd.reconnectTimer)
            return; // one pending attempt per shard
        const attempt = wsd.reconnectAttempts++;
        const delay = Math.min(1000 * 2 ** attempt, 60000) * (0.5 + Math.random() / 2);
        wsd.reconnectTimer = setTimeout(async () => {
            wsd.reconnectTimer = undefined;
            wsd.resume = tryResume && !!wsd.session_id && !!wsd.resume_url && attempt < 3;
            if (!wsd.resume) {
                wsd.session_id = '';
                wsd.seq = -1;
            }
            const url = wsd.resume ? wsd.resume_url : await this.getGatewayUrl();
            if (this.websocket[wsd.shard] !== wsd)
                return;
            if (!url) {
                this.scheduleReconnect(wsd, false); // nothing to connect to yet; back off and retry
                return;
            }
            this.createSocket(wsd, url);
        }, delay);
    }

    private onMessage(wsd: WebSocketData, event: MessageEvent, shardNum: number) {
        const message: GatewayPayload = Object.assign(new GatewayPayload(), JSON.parse(event.data));
        if (message.s)
            wsd.seq = message.s;

        this.debug(`${this.baseStr('Message')} | Shard: ${shardNum} | OP: ${message.op}`);

        switch (message.op) {
            case 0:
                this.onEvent(message, wsd);
                break;
            case 1:
                this.sendPayload(wsd.ws, new HeartBeatPayload(wsd.seq));
                break;
            case 7:
                wsd.ws.close(4000); // d is null; close non-1000 so the close handler resumes
                break;
            case 9:
                if (message.d) {
                    this.sendPayload(wsd.ws, new ResumePayload(DiscordMinimal.token ?? '', wsd.session_id, wsd.seq));
                } else {
                    wsd.resume = false;
                    wsd.session_id = '';
                    const ws = wsd.ws;
                    setTimeout(() => {
                        if (wsd.ws === ws) {
                            this.sendPayload(
                                ws,
                                new IdentifyPayload(DiscordMinimal.token ?? '', this.intents, [shardNum, this.shards])
                            );
                        }
                    }, 1000 + Math.random() * 4000);
                }
                break;
            case 10:
                wsd.ackPending = false;
                this.startHeartbeat(wsd, shardNum, parseInt(message.d.heartbeat_interval));
                if (wsd.resume)
                    this.sendPayload(
                        wsd.ws,
                        new ResumePayload(DiscordMinimal.token ?? '', wsd.session_id, wsd.seq),
                    );
                else
                    this.sendPayload(
                        wsd.ws,
                        new IdentifyPayload(DiscordMinimal.token ?? '', this.intents, [
                            shardNum,
                            this.shards,
                        ]),
                    );
                break;
            case 11:
                wsd.ackPending = false;
                this.heartbeats[shardNum].lastReceive = new Date();
                //Heartbeat ACK
                break;
            default:
                this.error('Unknown OP Code: ' + message.op);
        }
    }

    private debug(message: string) {
        this.emit('debug', message);
    }

    private error(message: string) {
        if (this.listenerCount('error') > 0)
            this.emit('error', message);
        else
            console.error(message);
    }

    private onOpen(event: WebSocket.Event, shardId: number) {
        this.debug(`${this.baseStr('Open')} | Shard: ${shardId} | Event type: ${event.type}`);
    }

    private onClose(event: CloseEvent, shardId: number) {
        const code = event.code;
        const wsd = this.websocket[shardId];
        const hb = this.heartbeats[shardId];
        if (hb?.timer) {
            clearInterval(hb.timer);
            hb.timer = undefined;
        }
        this.debug(`${this.baseStr('Close')} | Shard: ${shardId} | Code: ${code} | Reason: ${event.reason}`);
        if (!wsd)
            return;

        if ([4004, 4010, 4012, 4013, 4014].includes(code)) { // auth failed, invalid shard/version/intents
            this.error(`Fatal gateway close ${code}: ${event.reason}`);
            return; // A retry won't help us here, so just stop
        }

        if (code === 4011) {
            this.initReconnectFull();
            return;
        } // sharding required

        this.scheduleReconnect(wsd, ![4007, 4009].includes(code)); // session unusable, don't resume
    }

    private initReconnectFull() {
        for (const wsd of this.websocket) {
            if (!wsd)
                continue;
            if (wsd.reconnectTimer) {
                clearTimeout(wsd.reconnectTimer);
                wsd.reconnectTimer = undefined;
            }
            const hb = this.heartbeats[wsd.shard];
            if (hb?.timer) {
                clearInterval(hb.timer);
                hb.timer = undefined;
            }
            wsd.ws.removeAllListeners();
            // A socket still connecting emits 'error' when torn down; with no listener Node throws
            wsd.ws.on('error', () => { });
            wsd.ws.terminate();
        }
        this.websocket = [];
        this.login(DiscordMinimal.token ?? '');
    }

    public getShardWebSocket(shardId: number): WebSocketData | undefined {
        return this.websocket.find(ws => ws.shard === shardId);
    }

    public sendPayload(ws: WebSocket, message: GatewayPayload): void {
        if (ws.readyState === OPEN) ws.send(JSON.stringify(message));
    }

    private onEvent(json: GatewayPayload, wsd: WebSocketData): void {
        const eventId = json.t;

        this.debug(`${this.baseStr('Event received')} | Shard: ${wsd.shard} | ID: ${eventId}`);

        if (!eventId) {
            return;
        }

        this.emit('eventRaw', eventId, JSON.stringify(json.d));

        const event = EVENTS_MAP[eventId];
        if (event) {
            this.emit(event.eventId, event.dataMap(json.d));
        } else if (eventId === 'READY') {
            const ready = new DiscordReady(json.d);
            wsd.session_id = ready.session_id;
            wsd.resume_url = ready.resume_gateway_url;
            wsd.reconnectAttempts = 0;
            this.emit('ready', ready);
        } else if (eventId === 'RESUMED') {
            wsd.reconnectAttempts = 0;
            this.emit('resumed');
        }

        else if (
            [
                'GUILD_APPLICATION_COMMAND_INDEX_UPDATE',
                'CHANNEL_TOPIC_UPDATE',
                'THREAD_MEMBERS_UPDATE', // Just a list of thread members?
                'VOICE_CHANNEL_STATUS_UPDATE',
                'VOICE_CHANNEL_START_TIME_UPDATE'
            ].includes(eventId)
        ) {
            //TODO: I've seen these event id's but no idea what their payload is... Can't find docs on them
        } else {
            console.log('UNKNOWN EVENT!', eventId);
        }
    }

    private startHeartbeat(wsd: WebSocketData, shardNum: number, heartbeatDelay: number) {
        if (!this.heartbeats[shardNum]) {
            this.heartbeats[shardNum] = {
                timer: undefined,
                lastSend: new Date(0),
                lastReceive: new Date(0),
            };
        }

        const hBData = this.heartbeats[shardNum];

        if (hBData.timer)
            clearInterval(hBData.timer);

        hBData.timer = setInterval(() => {
            if (wsd.ackPending) {
                wsd.ws.terminate();
                return;
            }
            wsd.ackPending = true;
            hBData.lastSend = new Date();
            this.sendPayload(wsd.ws, new HeartBeatPayload(wsd.seq));
            this.debug(`${this.baseStr('Heartbeat')} | Shard: ${shardNum} | Delay: ${heartbeatDelay}`);
        }, heartbeatDelay);
    }

    private baseStr(str: string): string {
        return str + ' '.repeat(20 - str.length);
    }

    public getHeartBeatData() {
        return this.heartbeats.map((hbd, i) => ({
            shardId: i,
            lastReceive: hbd.lastReceive,
            lastSend: hbd.lastSend,
            timerSet: !!hbd.timer
        }));
    }
}

export default DiscordMinimal;