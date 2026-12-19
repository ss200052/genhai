#!/usr/bin/env node

import { Context } from '@ss200052/cordis'
import { pathToFileURL } from 'node:url'
import Loader from '@ss200052/cordis-plugin-loader'

const ctx = new Context()
ctx.baseUrl = pathToFileURL(process.cwd()).href + '/'

await ctx.plugin(Loader)
await ctx.loader.create({
  name: '@ss200052/cordis-plugin-include',
  config: {
    path: './cordis.yml',
  },
})
