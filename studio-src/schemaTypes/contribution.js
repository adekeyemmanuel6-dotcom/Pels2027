import {defineType, defineField} from 'sanity'

export const contribution = defineType({
  name: 'contribution',
  title: 'Contribution',
  type: 'document',
  fields: [
    defineField({name: 'amountNGN', title: 'Amount (₦)', type: 'number', validation: (r) => r.required().min(1)}),
    defineField({
      name: 'itemSlug',
      title: 'Wedding need (slug)',
      description: 'Use the item slug (e.g. cake) or "general" for any-amount gifts.',
      type: 'string',
      initialValue: 'general',
    }),
    defineField({
      name: 'status',
      title: 'Status',
      description: 'Only "confirmed" contributions count toward the progress shown on the website.',
      type: 'string',
      options: {list: [{title: 'Pending', value: 'pending'}, {title: 'Confirmed', value: 'confirmed'}], layout: 'radio'},
      initialValue: 'pending',
    }),
    defineField({name: 'donorName', title: 'Name (optional)', type: 'string'}),
    defineField({name: 'message', title: 'Message (optional)', type: 'text', rows: 2}),
  ],
  preview: {
    select: {title: 'donorName', amount: 'amountNGN', item: 'itemSlug', status: 'status'},
    prepare: ({title, amount, item, status}) => ({
      title: `₦${Number(amount || 0).toLocaleString('en-NG')} · ${title || 'Anonymous'}`,
      subtitle: `${item || 'general'} · ${status || 'pending'}`,
    }),
  },
  orderings: [{title: 'Newest first', name: 'newest', by: [{field: '_createdAt', direction: 'desc'}]}],
})
