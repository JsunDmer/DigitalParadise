#!/usr/bin/env python3
"""CI 用：prebuild 之后向 build.gradle 注入 release 签名与 versionCode。"""
import os
import re

BUILD_GRADLE = 'android/app/build.gradle'

RELEASE_SIGNING = """signingConfigs {
        release {
            storeFile file('release.keystore')
            storePassword System.getenv('KEYSTORE_PASSWORD')
            keyAlias System.getenv('KEY_ALIAS')
            keyPassword System.getenv('KEY_PASSWORD')
        }"""


def main():
    version_code = os.environ['VERSION_CODE']
    with open(BUILD_GRADLE, encoding='utf-8') as f:
        src = f.read()

    src, count = re.subn(r'versionCode\s+\d+', f'versionCode {version_code}', src, count=1)
    assert count == 1, 'versionCode not found in build.gradle'

    assert 'signingConfigs {' in src, 'signingConfigs not found in build.gradle'
    src = src.replace('signingConfigs {', RELEASE_SIGNING, 1)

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
    print(f'Configured versionCode={version_code} with release signing')


if __name__ == '__main__':
    main()
