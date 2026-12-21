import {defineType, defineField, defineArrayMember} from 'sanity'

export const weddingBudget = defineType({
  name: 'weddingBudget',
  title: 'Wedding needs & prices',
  type: 'document',
  fields: [
    defineField({
      name: 'items',
      title: 'Wedding needs',
      description: 'Each card on the website. Change the amount, text or photo, then press Publish.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'need',
          title: 'Wedding need',
          fields: [
            defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
            defineField({
              name: 'slug',
              title: 'Slug (ID used by the website)',
              description: 'Do not change this for existing items: it links contributions to the item.',
              type: 'slug',
              options: {source: (doc, ctx) => ctx.parent?.name, maxLength: 60},
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'amountNGN',
              title: 'Estimated cost (₦)',
              type: 'number',
              validation: (r) => r.required().min(1).integer(),
            }),
            defineField({name: 'description', title: 'Short description', type: 'text', rows: 2}),
            defineField({
              name: 'image',
              title: 'Photo',
              description: 'Optional. If empty, the default photo is used. Landscape photos work best.',
              type: 'image',
              options: {hotspot: true},
            }),
          ],
          preview: {
            select: {title: 'name', amount: 'amountNGN', media: 'image'},
            prepare: ({title, amount, media}) => ({
              title,
              subtitle: amount ? `₦${Number(amount).toLocaleString('en-NG')}` : 'No amount',
              media,
            }),
          },
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Wedding needs & prices'})},
})
