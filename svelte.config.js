// The parts are written from the Solid ones, so what Svelte advises on their
// source does not apply: `props` is passed whole and stays live, `{@const}`
// works in every Svelte we support, and each part's own tests judge its roles.
const isOurChoice = ({ code }) =>
  /^(state_referenced_locally|const_tag_deprecated|a11y_)/.test(code);

export default {
  compilerOptions: { warningFilter: (warning) => !isOurChoice(warning) },
};
