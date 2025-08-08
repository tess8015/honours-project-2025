import json

import requests


def check_url_safety(url):
    API_KEY = "AIzaSyDjesu1hKcLsRYmyEUPC-lsclr8ZHrkRJ8"
    endpoint = f"https://safebrowsing.googleapis.com/v4/threatMatches:find?key={API_KEY}"
    headers = {"Content-Type": "application/json"}

    if type(url) is str:
        threatEntries_value = [{"url": url}]
    elif type(url) is list:
        threatEntries_value = [{"url": u} for u in url]
    else:
        raise ValueError("URL must be a string or a list of strings.")

    payload = {
        "client": {
            "clientId": "your-client-id",
            "clientVersion": "1.0"
        },
        "threatInfo": {
            "threatTypes": ["THREAT_TYPE_UNSPECIFIED", "MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE",
                            "POTENTIALLY_HARMFUL_APPLICATION"],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["THREAT_ENTRY_TYPE_UNSPECIFIED", "URL", "EXECUTABLE"],
            "threatEntries": threatEntries_value
        }
    }

    response = requests.post(endpoint, headers=headers, data=json.dumps(payload))

    if response.status_code == 200:
        result = response.json()
        return result
    else:
        return f"Error: {response.status_code}, {response.text}"


# Example usage
url_to_check = ["http://unauthorisesignin-attempt.com/", 'http://unauthorisesignin-attempt.com/']

new_urls = """https://case-id-100987736065.mfbsp1324.click/?support-id-10048231
http://obxbnbinn.com/
http://remotinglivefix.pages.dev/
https://support-3425.ubpages.com/432-23/
https://bafkreieaf76taco73pudblwjxda6p5lpfwgzwehwwyx7fnmt2u22ocnxdy.ipfs.dweb.link/
https://manager.businessfanpage-checking.com/112766780175753
https://ai-cleaner.pro/click?key=dac266df1904b42a6494&SUB_ID_SHORT=4b8f5bf2743fd4d3f2b354de194d7a62&COST_CPC=&PLACEMENT_ID=236
http://case-id-100987738600.mfbsp1324.click/
http://vajspis.pro/
https://stieamccommnunlty.com/bubyt/wester/piuty
http://vip.tiktokai.cyou/
https://business.account-access-security-overview.com/case/108824880450632
https://stieamccommnunlty.com/piryt/cibr/aopet
http://www.xiuqingc.cn/
http://lqsvchffoc.duckdns.org/en/
http://bafybeibawtshn5f2ahhbsm3ohtbtropxa6e272yakcogbfilw4houypxgq.ipfs.flk-ipfs.xyz/kid.html
https://stieamccommnunlty.com/iutye/asorp/qwpoer
http://support-rectification.vercel.app/app/index.html
http://www.i551001.cc/
https://att-webmail-106197.weeblysite.com/
https://klapzan.wpenginepowered.com/klarna/id.html
https://klapzan.wpenginepowered.com/klarna/personal.html
https://home-101430.weeblysite.com/
https://stieamccommnunlty.com/mitye/zopilt/lowe
http://verifebay.digital/tracking/wF8UEjrQKIDL7smX
https://stieamccommnunlty.com/nuytre/asprot/deot
https://amazon-clone-ten-lemon.vercel.app/
https://www.helpcenter1702.click/
http://helpcenter1702.click/
https://home-107836.weeblysite.com/
https://fghujjhuik.weeblysite.com/
https://shorten.world/@interaction_streamlining_435423
https://trezar-suiiteapp-org.webflow.io/
https://login-screen-100683.weeblysite.com/
https://mettammaskextensiion.webflow.io/
https://trezon-or-suite.webflow.io/
http://sign-in-to-juno-100128.weeblysite.com/
https://imtoken-iv.com/
https://anydo-user-uploads.s3.amazonaws.com/D9SbebBErRIg6iHgtzRKBw_d8ab25ace5814b029b7d2aff93a4dbc4_docsign.html
https://stieamccommnunlty.com/mnute/dpept/sofrp
http://page-helpdesk-appeal-decision-center.d3jupod2lkiy38.amplifyapp.com/
https://stieamccommnunlty.com/blifor/cope/sdorpe""".split('\n')

import pandas as pd

df = pd.read_csv('/Users/joshua/PycharmProjects/honours-project-2025/data_set/URL_ds/openphish.csv')
urls = df['url'].tolist()
for x in urls[:8]:
    print(x)
    print(check_url_safety(x))
    print('---')
