# features.py
import pandas as pd
import numpy as np

def create_features(data, txn_map, amt_map, encoders, columns):
    df = pd.DataFrame([data])

    # --- datetime ---
    df['trans_date_trans_time'] = pd.to_datetime(df['trans_date_trans_time'])
    df['dob'] = pd.to_datetime(df['dob'])

    df['hour'] = df['trans_date_trans_time'].dt.hour
    df['dayofweek'] = df['trans_date_trans_time'].dt.dayofweek
    df['is_weekend'] = (df['dayofweek'] >= 5).astype(int)

    df['age'] = (df['trans_date_trans_time'] - df['dob']).dt.days // 365

    # --- distance ---
    lat1 = np.radians(df['lat'])
    lon1 = np.radians(df['long'])
    lat2 = np.radians(df['merch_lat'])
    lon2 = np.radians(df['merch_long'])

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = np.sin(dlat/2)**2 + np.cos(lat1)*np.cos(lat2)*np.sin(dlon/2)**2
    c = 2 * np.arcsin(np.sqrt(a))

    df['distance'] = 6371 * c

    # --- behavioral ---
    cc = df['cc_num'].iloc[0]
    amt = df['amt'].iloc[0]

    df['txn_count'] = txn_map.get(cc, 1)
    df['avg_amt_user'] = amt_map.get(cc, amt)

    # --- encoding ---
    cat_cols = ['merchant','category','gender','job','city','state']

    for col in cat_cols:
        le = encoders[col]
        val = str(df[col].iloc[0])
        if val in le.classes_:
            df[col] = le.transform([val])
        else:
            df[col] = -1  # unseen category fallback

    # --- drop unwanted ---
    df = df.drop(columns=[
        'first','last','street','trans_num','cc_num',
        'dob','trans_date_trans_time',
        'lat','long','merch_lat','merch_long'
    ], errors='ignore')

    # --- column alignment ---
    df = df.reindex(columns=columns, fill_value=0)

    return df