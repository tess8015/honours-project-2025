import csv
from urllib.parse import urlparse
import ipaddress
from pathlib import Path
import random
import pandas as pd
from collections import Counter
from sklearn.ensemble import RandomForestClassifier





def count_good_bad():

    base_dir = Path(__file__).parent.parent
    file_path_train = base_dir / 'data_set' / 'URL_ds' / 'training_data.csv'
    file_path_test = base_dir / 'data_set' / 'URL_ds' / 'test_data.csv'
    counts_train = Counter()
    counts_test = Counter()

    with open(file_path_train, mode='r', encoding='utf-8') as file_train:
        reader_train = csv.DictReader(file_train)  # Use DictReader to access columns by name
        for row in reader_train:
            value = row['Label'].strip().lower()  # Normalize to lowercase
            if value in ["good", "bad"]:
                counts_train[value] += 1
    print("Training data:")
    print( {"good": counts_train.get("good", 0), "bad": counts_train.get("bad", 0)})

    with open(file_path_test, mode='r', encoding='utf-8') as file_test:
        reader_test = csv.DictReader(file_test)  # Use DictReader to access columns by name
        for row in reader_test:
            value = row['Label'].strip().lower()  # Normalize to lowercase
            if value in ["good", "bad"]:
                counts_test[value] += 1
    print("Test data:")
    print( {"good": counts_test.get("good", 0), "bad": counts_test.get("bad", 0)})


def add_to_train_csv(row):

    base_dir = Path(__file__).parent.parent
    file_path = base_dir / 'data_set' / 'URL_ds' / 'training_data.csv'
    if file_path.stat().st_size == 0:
        with file_path.open(mode='w', newline='', encoding='utf-8') as file:
            writer = csv.writer(file)
            writer.writerow([
                "ID", "NumDots", "SubdomainLevel", "PathLevel", "UrlLength", "NumDash",
                "NumDashInHostname", "AtSymbol", "TildeSymbol", "NumUnderscore",
                "NumPercent", "NumQueryComponents", "NumAmpersand", "NumHash",
                "NumNumericChars", "RandomString", "IpAddress",
                "DomainInSubdomains", "DomainInPaths",
                "HostnameLength", "PathLength", "QueryLength", "DoubleSlashInPath",
                "Label"
            ])

    with file_path.open(mode='a', newline='', encoding='utf-8') as file:
        writer = csv.writer(file)
        writer.writerow(row)

def add_to_test_csv(row):
    base_dir = Path(__file__).parent.parent
    file_path = base_dir / 'data_set' / 'URL_ds' / 'test_data.csv'
    if file_path.stat().st_size == 0:
        with file_path.open(mode='w', newline='', encoding='utf-8') as file:
            writer = csv.writer(file)
            writer.writerow([
                "ID", "NumDots", "SubdomainLevel", "PathLevel", "UrlLength", "NumDash",
                "NumDashInHostname", "AtSymbol", "TildeSymbol", "NumUnderscore",
                "NumPercent", "NumQueryComponents", "NumAmpersand", "NumHash",
                "NumNumericChars", "RandomString", "IpAddress",
                "DomainInSubdomains", "DomainInPaths",
                "HostnameLength", "PathLength", "QueryLength", "DoubleSlashInPath",
                "Label"
            ])

    with file_path.open(mode='a', newline='', encoding='utf-8') as file:
        writer = csv.writer(file)
        writer.writerow(row)

def shuffle_csv():
    base_dir = Path(__file__).parent.parent
    file_path = base_dir / 'data_set' / 'URL_ds' / 'phishing_site_urls.csv'
    with file_path.open(mode='r', encoding='utf-8') as file:
        reader = csv.reader(file)
        cvs_rows = list(reader)

    header = cvs_rows[0]  # First row is the header
    data_rows = cvs_rows[1:]  # All rows except the header

    # Shuffle the data rows
    random.shuffle(data_rows)

    # Combine header with shuffled data rows
    shuffled_rows = [header] + data_rows

    # Write the shuffled rows back to the CSV file
    with file_path.open(mode='w', newline='', encoding='utf-8') as file:
        writer = csv.writer(file)
        writer.writerows(shuffled_rows)

def del_csvs_contents():
    base_dir = Path(__file__).parent.parent
    file_path_train = base_dir / 'data_set' / 'URL_ds' / 'training_data.csv'
    file_path_test = base_dir / 'data_set' / 'URL_ds' / 'test_data.csv'
    file_path_train.open(mode='w', newline='', encoding='utf-8').close()
    file_path_test.open(mode='w', newline='', encoding='utf-8').close()


# extract; UrlLength, NumDots, NumUnderscore, NumDash, IpAddress
def extract_features():
    del_csvs_contents()

    # Open the CSV file
    base_dir = Path(__file__).parent.parent
    file_path = base_dir / 'data_set' / 'URL_ds' / 'phishing_site_urls.csv'
    with file_path.open(mode='r', encoding='utf-8') as file:
        reader = csv.reader(file)
        # skip the header row
        next(reader)
        df = pd.read_csv(file_path)
        row_count = len(df)
        train = int(row_count * 0.8)
        for index, row in enumerate(reader):
            url = row[0]
            label = row[1]

            new_row = get_features_from_url(index, url)

            # Append the label
            new_row.append(label)

            # Split into train and test
            if index <= train:
                add_to_train_csv(new_row)
            else:
                add_to_test_csv(new_row)



def get_features_from_url(index, url):
    new_row = []

    parsed_url = urlparse(url)
    hostname = parsed_url.hostname or ""
    path = parsed_url.path or ""
    query = parsed_url.query or ""

    # Extract features
    new_row.append(index)  # ID
    new_row.append(url.count("."))  # NumDots
    new_row.append(hostname.count(".") - 1 if hostname.count(".") > 0 else 0)  # SubdomainLevel
    new_row.append(path.count("/"))  # PathLevel
    new_row.append(len(url))  # UrlLength
    new_row.append(url.count("-"))  # NumDash
    new_row.append(hostname.count("-"))  # NumDashInHostname
    new_row.append("@" in url)  # AtSymbol
    new_row.append("~" in url)  # TildeSymbol
    new_row.append(url.count("_"))  # NumUnderscore
    new_row.append(url.count("%"))  # NumPercent
    new_row.append(query.count("&") + 1 if query else 0)  # NumQueryComponents
    new_row.append(url.count("&"))  # NumAmpersand
    new_row.append(url.count("#"))  # NumHash
    new_row.append(sum(c.isdigit() for c in url))  # NumNumericChars

    new_row.append(len(set(url)) / len(url) if len(url) > 0 else 0)  # RandomString

    # Check if hostname is an IP address
    try:
        ipaddress.ip_address(hostname)
        new_row.append(True)  # IpAddress
    except ValueError:
        new_row.append(False)

    new_row.append(hostname in parsed_url.netloc)  # DomainInSubdomains
    new_row.append(hostname in path)  # DomainInPaths

    new_row.append(len(hostname))  # HostnameLength
    new_row.append(len(path))  # PathLength
    new_row.append(len(query))  # QueryLength
    new_row.append("//" in path)  # DoubleSlashInPath

    return new_row


if __name__ == "__main__":
    shuffle_csv()

    del_csvs_contents()
    extract_features()

    count_good_bad()

