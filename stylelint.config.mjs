/**
 * No left, right, top or bottom in our own CSS: that's what this project is about.
 * When something really is physical, switch the rule off for that line and say why:
 *   stylelint-disable-next-line logical-css/require-logical-properties -- the reason
 */
export default {
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  extends: ['stylelint-plugin-logical-css/configs/recommended'],
  rules: {
    'block-no-empty': true,
    'color-no-invalid-hex': true,
    'custom-property-no-missing-var-function': true,
    'declaration-block-no-duplicate-properties': true,
    'property-no-unknown': true,
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global', 'deep'] }],
    'unit-no-unknown': true,
  },
  overrides: [{ files: ['**/*.{astro,vue}'], customSyntax: 'postcss-html' }],
}
