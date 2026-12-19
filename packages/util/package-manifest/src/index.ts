/**
 * Public package manifest and plugin display types, with no runtime exports.
 * @module @ss200052/genhai-package-manifest
 */

export type {
  ClientModuleStylesheetDescriptor,
  ClientModuleStyleContext,
  ClientModuleMeta,
  ClientModuleMetaFactory,
  ClientAsyncRequireOptions,
  ClientBundleRequire,
  ClientModuleFactory,
  GenhaiClientModuleManifest,
} from './client-module.ts'

export type {
  GenhaiBundleManifest,
  GenhaiClientManifest,
  GenhaiEnginesManifest,
  GenhaiManifest,
  GenhaiPackageManifest,
  GenhaiProfileManifest,
  LocalizedText,
  PluginLocalizedMeta,
} from './types.ts'
