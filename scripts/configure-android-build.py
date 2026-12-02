#!/usr/bin/env python3
"""CI 用：prebuild 之后注入 release 签名、versionCode/versionName，并裁剪 CPU 架构。"""
import os
import re

BUILD_GRADLE = 'android/app/build.gradle'
GRADLE_PROPERTIES = 'android/gradle.properties'
REACT_NATIVE_ARCHITECTURES = 'arm64-v8a'

RELEASE_SIGNING = """signingConfigs {
        release {
            storeFile file('release.keystore')
            storePassword System.getenv('KEYSTORE_PASSWORD')
            keyAlias System.getenv('KEY_ALIAS')
            keyPassword System.getenv('KEY_PASSWORD')
        }"""


def main():
    version_code = os.environ['VERSION_CODE']
    version_name = os.environ['VERSION_NAME']
    with open(BUILD_GRADLE, encoding='utf-8') as f:
        src = f.read()

    src, count = re.subn(r'versionCode\s+\d+', f'versionCode {version_code}', src, count=1)
    assert count == 1, 'versionCode not found in build.gradle'

    src, count = re.subn(r'versionName\s+"[^"]+"', f'versionName "{version_name}"', src, count=1)
    assert count == 1, 'versionName not found in build.gradle'

    assert 'signingConfigs {' in src, 'signingConfigs not found in build.gradle'
    src = src.replace('signingConfigs {', RELEASE_SIGNING, 1)

    ndk_block = f"""defaultConfig {{
        ndk {{
            abiFilters '{REACT_NATIVE_ARCHITECTURES}'
        }}"""
    assert 'defaultConfig {' in src, 'defaultConfig not found in build.gradle'
    src = src.replace('defaultConfig {', ndk_block, 1)

    src, count = re.subn(
        r'(release\s*\{[^}]*?signingConfig\s+)signingConfigs\.debug',
        r'\1signingConfigs.release',
        src,
        count=1,
        flags=re.S,
    )
    assert count == 1, 'release signingConfig not found in build.gradle'

    with open(BUILD_GRADLE, 'w', encoding='utf-8') as f:
        f.write(src)

    with open(GRADLE_PROPERTIES, encoding='utf-8') as f:
        props = f.read()
    props, count = re.subn(
        r'(?m)^reactNativeArchitectures=.*$',
        f'reactNativeArchitectures={REACT_NATIVE_ARCHITECTURES}',
        props,
        count=1,
    )
    if count == 0:
        props = props.rstrip('\n') + f'\nreactNativeArchitectures={REACT_NATIVE_ARCHITECTURES}\n'
    with open(GRADLE_PROPERTIES, 'w', encoding='utf-8') as f:
        f.write(props)

    print(
        f'Configured versionCode={version_code}, versionName={version_name}, '
        f'signing, architectures={REACT_NATIVE_ARCHITECTURES}'
    )


if __name__ == '__main__':
    main()
