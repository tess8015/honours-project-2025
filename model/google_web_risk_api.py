from google.cloud import webrisk_v1
from google.cloud.webrisk_v1 import SearchUrisResponse


def search_uri(
        uri: str, threat_type: webrisk_v1.ThreatType.MALWARE
) -> SearchUrisResponse:
    """Checks whether a URI is on a given threatList.

    Multiple threatLists may be searched in a single query. The response will list all
    requested threatLists the URI was found to match. If the URI is not
    found on any of the requested ThreatList an empty response will be returned.

    Args:
        uri: The URI to be checked for matches
            Example: "http://testsafebrowsing.appspot.com/s/malware.html"
        threat_type: The ThreatLists to search in. Multiple ThreatLists may be specified.
            Example: threat_type = webrisk_v1.ThreatType.MALWARE

    Returns:
        SearchUrisResponse that contains a threat_type if the URI is present in the threatList.
    """
    webrisk_client = webrisk_v1.WebRiskServiceClient()

    request = webrisk_v1.SearchUrisRequest()
    request.threat_types = threat_type
    request.uri = uri

    response = webrisk_client.search_uris(request)
    if response.threat.threat_types:
        print(f"The URI has the following threat: {response}")
    else:
        print("The URL is safe!")
    return response


import os

os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = "groovy-plating-318317-2601141d4307.json"

# Example usage
threat_type = [webrisk_v1.ThreatType.MALWARE,
               webrisk_v1.ThreatType.SOCIAL_ENGINEERING, webrisk_v1.ThreatType.UNWANTED_SOFTWARE,
               webrisk_v1.ThreatType.SOCIAL_ENGINEERING_EXTENDED_COVERAGE]

import pandas as pd

df = pd.read_csv('/Users/joshua/PycharmProjects/honours-project-2025/data_set/URL_ds/openphish.csv')
urls = df['url'].tolist()
for x in urls[:8]:
    print(x)
    search_uri(x, threat_type)
    print('\n')
