const { withProjectBuildGradle } = require('expo/config-plugins');

const MARKER = '// @lv-agencies kotlin-skip-metadata-version-check';

module.exports = function withKotlinSkipMetadataCheck(config) {
  return withProjectBuildGradle(config, (mod) => {
    if (mod.modResults.contents.includes(MARKER)) {
      return mod;
    }

    const snippet = `
${MARKER}
subprojects {
  tasks.withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompile).configureEach {
    compilerOptions {
      freeCompilerArgs.add("-Xskip-metadata-version-check")
    }
  }
}
`;
    mod.modResults.contents = `${mod.modResults.contents}\n${snippet}`;
    return mod;
  });
};
