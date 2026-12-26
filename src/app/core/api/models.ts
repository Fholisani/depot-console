/**
 * Friendly names for the types generated from Depot's contract (`contracts/depot.yaml`, kept in
 * sync with `depot/web/src/main/resources/contracts/depot.yaml` by `npm run contract:sync`).
 * Never hand-write a request or response shape: add it here from the generated `components`.
 */
import type { components } from './schema';

type Schemas = components['schemas'];
type Parameters = components['parameters'];

export type TenantInfo = Schemas['TenantInfo'];
export type FirstLogin = Schemas['FirstLogin'];
export type OnboardingStep = Schemas['OnboardingStep'];
export type WhoAmI = Schemas['WhoAmI'];
export type Namespace = Schemas['Namespace'];
/** Every field is optional on the wire: create applies defaults, update keeps what is missing. */
export type NamespaceSettings = Partial<Schemas['NamespaceSettings']>;
export type UsageReport = Schemas['UsageReport'];
/** Order of the file list: newest (default), oldest, name, name-desc. */
export type FileSort = Parameters['FileSort'];
/** Order of an album's items: as {@link FileSort}, or `album` (the owner's own order). */
export type AlbumItemSort = Parameters['AlbumItemSort'];
export type PlanOffer = Schemas['PlanOffer'];
export type PlanRequest = Schemas['PlanRequest'];
export type BillingOverview = Schemas['BillingOverview'];
export type PlanRequestStarted = Schemas['PlanRequestStarted'];
export type OperatorPlanRequest = Schemas['OperatorPlanRequest'];
export type ApiKey = Schemas['ApiKey'];
export type CreatedApiKey = Schemas['CreatedApiKey'];
export type NewApiKey = Schemas['NewApiKey'];
export type SignupRequest = Schemas['SignupRequest'];
export type SignupResult = Schemas['SignupResult'];

export type CreateUpload = Schemas['CreateUpload'];
export type Upload = Schemas['Upload'];
export type UploadStatus = Schemas['UploadStatus'];
export type PartTarget = Schemas['PartTarget'];
export type CompleteUpload = Schemas['CompleteUpload'];
export type ObjectResult = Schemas['ObjectResult'];
export type DepotObject = Schemas['Object'];
export type Version = Schemas['Version'];
export type VersionStatus = Schemas['VersionStatus'];
export type RestoreResult = Schemas['RestoreResult'];
export type CopyResult = Schemas['CopyResult'];
export type Tags = Schemas['Tags'];
export type SearchHit = Schemas['SearchHit'];
export type SearchResults = Schemas['SearchResults'];
export type FileItem = Schemas['FileItem'];
export type FilePage = Schemas['FilePage'];
export type FileCounts = Schemas['FileCounts'];
export type FileGroup = Schemas['FileGroup'];
export type FileGroupFilter = Schemas['FileGroupFilter'];
export type MediaFacts = Schemas['MediaFacts'];
export type FilePlace = Schemas['FilePlace'];
export type SearchFilter = Schemas['SearchFilter'];
export type Person = Schemas['Person'];
export type PersonBody = Schemas['PersonBody'];
export type AgePhrase = Schemas['AgePhrase'];
export type AgePhrases = Schemas['AgePhrases'];
export type Ride = Schemas['Ride'];
export type RideLap = Schemas['RideLap'];
export type RideDetail = Schemas['RideDetail'];
export type RideSamples = Schemas['RideSamples'];
export type RideStats = Schemas['RideStats'];
export type RideClip = Schemas['RideClip'];
export type RideMatch = Schemas['RideMatch'];
export type VideoOverlay = Schemas['VideoOverlay'];
export type Moment = Schemas['Moment'];
export type DuplicateFile = Schemas['DuplicateFile'];
export type DuplicateMatches = Schemas['DuplicateMatches'];
/** What a file list shows, from search or from the database list. */
export type ListedFile = SearchHit | FileItem;
export type Progress = Schemas['Progress'];
export type ViewInfo = Schemas['ViewInfo'];
export type Share = Schemas['Share'];
export type ThumbnailInfo = Schemas['ThumbnailInfo'];
export type SharedLink = Schemas['SharedLink'];
export type SharedItem = Schemas['SharedItem'];
export type SharedItemPage = Schemas['SharedItemPage'];
export type ShareItemStat = Schemas['ShareItemStat'];
export type Album = Schemas['Album'];
export type AlbumItem = Schemas['AlbumItem'];
export type AlbumItemPage = Schemas['AlbumItemPage'];
export type AlbumAddResult = Schemas['AlbumAddResult'];
export type AlbumRemoved = Schemas['AlbumRemoved'];
export type AlbumRef = Schemas['AlbumRef'];
export type AlbumMembership = Schemas['AlbumMembership'];
export type CreateAlbum = Schemas['CreateAlbum'];
export type UpdateAlbum = Schemas['UpdateAlbum'];
export type LifecycleRule = Schemas['LifecycleRule'];
export type LifecycleRuleBody = Schemas['LifecycleRuleBody'];
export type LifecyclePreview = Schemas['LifecyclePreview'];
export type Webhook = Schemas['Webhook'];
export type WebhookBody = Schemas['WebhookBody'];
export type CreatedWebhook = Schemas['CreatedWebhook'];

export type DepotError = Schemas['Error'];
export type ErrorReason = Schemas['ErrorReason'];
export type ErrorEnvelope = Schemas['ErrorEnvelope'];

/** The success envelope every JSON response under `/v1` uses. */
export interface Envelope<T> {
  data: T;
  errors: [];
  message: null;
}
