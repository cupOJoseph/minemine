module.exports = {
  guide: [
    'overview',
    'luanti',
    {
      type: 'category',
      label: 'MineMine Core',
      items: [
        {
          type: 'category',
          label: 'Structures',
          items: ['core/structures/villages', 'core/structures/workshops']
        },
        'core/economy',
        'core/protecting-blocks'
      ]
    }
  ]
};
