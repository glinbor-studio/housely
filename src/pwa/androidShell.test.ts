import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The Android app is a TWA shell (see docs/android.md): LauncherActivity hands over to Chrome, and on
// the way it enables or disables the site settings shortcut component. If that component is not
// declared in the manifest, Android kills the app before Chrome opens and the icon does nothing.
const manifest = readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8')
const buildGradle = readFileSync('android/app/build.gradle', 'utf8')

describe('Android shell', () => {
  it('declares the manage data activity that LauncherActivity toggles on launch', () => {
    expect(manifest).toContain(
      'android:manageSpaceActivity="com.google.androidbrowserhelper.trusted.ManageDataLauncherActivity"',
    )
    expect(manifest).toContain(
      'android:name="com.google.androidbrowserhelper.trusted.ManageDataLauncherActivity"',
    )
    expect(manifest).toContain('android:name="android.support.customtabs.trusted.MANAGE_SPACE_URL"')
    expect(manifest).toContain('android:value="@string/default_url"')
  })

  it('opens the website with the version of the APK, so the website can offer a newer one', () => {
    expect(buildGradle).toContain('"https://${twaHost}/?apk=${versionNameValue}"')
  })

  it('keeps the quotes of asset_statements escaped, so the compiled statement stays valid JSON', () => {
    // In build.gradle the statement is a Groovy string that becomes a string resource: only \\"
    // survives both, a plain " is eaten by the resource compiler and Chrome cannot parse the result
    const statement = buildGradle.slice(buildGradle.indexOf("'asset_statements'"))
    expect(statement).toContain('\\\\"relation\\\\"')
    expect(statement).toContain('\\\\"delegate_permission/common.handle_all_urls\\\\"')
    expect(statement).toContain('\\\\"target\\\\"')
    expect(statement).toContain('\\\\"namespace\\\\": \\\\"web\\\\"')
    expect(statement).toContain('\\\\"site\\\\": \\\\"https://')
    expect(statement).not.toContain('"relation"')
  })
})
