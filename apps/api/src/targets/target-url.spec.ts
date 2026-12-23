import { parseTargetUrl } from './target-url';

describe('parseTargetUrl', () => {
  it('takes the DNS hostname as the target name source', () => {
    expect(parseTargetUrl('https://sklep.example/login')).toEqual({
      baseUrl: 'https://sklep.example/login',
      hostname: 'sklep.example',
    });
  });

  it('keeps localhost and port', () => {
    expect(parseTargetUrl('http://localhost:3000/')).toEqual({
      baseUrl: 'http://localhost:3000',
      hostname: 'localhost',
    });
  });

  it('rejects addresses without http or https', () => {
    expect(() => parseTargetUrl('sklep.example')).toThrow(
      'Adres musi być poprawnym URL-em http albo https',
    );
    expect(() => parseTargetUrl('ftp://sklep.example')).toThrow(
      'Adres musi zaczynać się od http:// albo https://',
    );
  });
});
