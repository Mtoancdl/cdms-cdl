/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(qi, Sequelize) {
    await qi.createTable('production_protocols', {
      production_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'productions', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      protocol_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'protocols', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
    });

    await qi.addConstraint('production_protocols', {
      fields: ['production_id', 'protocol_id'],
      type: 'primary key',
      name: 'pk_production_protocols',
    });
  },

  async down(qi) {
    await qi.dropTable('production_protocols');
  },
};
