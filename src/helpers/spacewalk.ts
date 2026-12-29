import { U8aFixed } from '@polkadot/types-codec';
import { SpacewalkPrimitivesCurrencyId } from '@polkadot/types/lookup';
import { Asset } from '@stellar/stellar-sdk';
import { convertRawHexKeyToPublicKey } from './stellar';

// Convert a hex string to an ASCII string
function hex_to_ascii(hexString: string, leading0x = true) {
  const hex = hexString.toString();
  let str = '';
  for (let n = leading0x ? 2 : 0; n < hex.length; n += 2) {
    str += String.fromCharCode(parseInt(hex.substr(n, 2), 16));
  }
  return str;
}

export function convertCurrencyToStellarAsset(currency: SpacewalkPrimitivesCurrencyId): Asset | null {
  if (!currency.isStellar) {
    return null;
  }

  const stellarAsset = currency.asStellar;

  try {
    if (stellarAsset.isStellarNative) {
      return Asset.native();
    } else if (stellarAsset.isAlphaNum4) {
      const code = tryConvertCodeToAscii(stellarAsset.asAlphaNum4.code);
      const issuer = convertRawHexKeyToPublicKey(stellarAsset.asAlphaNum4.issuer.toHex());
      return new Asset(code, issuer.publicKey());
    } else if (stellarAsset.isAlphaNum12) {
      const code = tryConvertCodeToAscii(stellarAsset.asAlphaNum12.code);
      const issuer = convertRawHexKeyToPublicKey(stellarAsset.asAlphaNum12.issuer.toHex());
      return new Asset(code, issuer.publicKey());
    } else {
      return null;
    }
  } catch {
    return null;
  }
}

function tryConvertCodeToAscii(code: U8aFixed) {
  const ascii = hex_to_ascii(code.toHex());
  if (ascii !== ascii.trim()) {
    throw Error('Asset code contains invalid space characters');
  }
  return ascii.replace('\0', '');
}

export function assetDisplayName(asset?: Asset, assetPrefix?: string, assetSuffix?: string): string {
  return asset ? `${assetPrefix || ''}${asset.getCode()}${assetSuffix || ''}` : '';
}
