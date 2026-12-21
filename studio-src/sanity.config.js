import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

const singleton = 'weddingBudget'

export default defineConfig({
  name: 'pels2027',
  title: 'PELS 2027 · Wedding Needs',
  projectId: 'qbz6zucr',
  dataset: 'production',
  basePath: '/studio',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('PELS 2027')
          .items([
            S.listItem()
              .title('Wedding needs & prices')
              .id(singleton)
              .child(S.document().schemaType(singleton).documentId(singleton).title('Wedding needs & prices')),
            S.listItem()
              .title('Contributions')
              .child(S.documentTypeList('contribution').title('Contributions')),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
    // the budget is a single document: don't offer "create new"
    templates: (templates) => templates.filter(({schemaType}) => schemaType !== singleton),
  },
  document: {
    actions: (input, {schemaType}) =>
      schemaType === singleton
        ? input.filter(({action}) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : input,
  },
})
